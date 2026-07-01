const SpendRequest = require("../models/SpendRequest");
const Group = require("../models/Group");

// someone wants to spend money from the pool, so they create a request first
// money does NOT leave the pool yet, it only leaves once someone approves it
exports.createRequest = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { amount, description } = req.body;

    if (!amount || !description) {
      return res.status(400).json({ message: "Amount and description required" });
    }

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    if (amount > group.poolBalance) {
      return res.status(400).json({ message: "Not enough balance in the pool for this" });
    }

    const request = await SpendRequest.create({
      group: groupId,
      requestedBy: req.userId,
      amount: amount,
      description: description,
    });

    res.status(201).json({ message: "Spend request created, waiting for approval", request });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Could not create spend request" });
  }
};

// another member of the group approves or rejects the request
// keeping the logic simple - one approval from someone other than the
// requester is enough to approve it, one rejection is enough to reject it
exports.decideRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { decision } = req.body; // "approved" or "rejected"

    if (decision !== "approved" && decision !== "rejected") {
      return res.status(400).json({ message: "Decision must be approved or rejected" });
    }

    const request = await SpendRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "pending") {
      return res.status(400).json({ message: "This request has already been decided" });
    }

    if (request.requestedBy.toString() === req.userId) {
      return res.status(400).json({ message: "You cannot approve your own request" });
    }

    request.approvals.push({ user: req.userId, decision: decision });
    request.status = decision;
    await request.save();

    // if approved, actually deduct the money from the group pool now
    if (decision === "approved") {
      const group = await Group.findById(request.group);
      group.poolBalance -= request.amount;
      await group.save();
    }

    res.status(200).json({ message: `Request ${decision}`, request });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Could not update request" });
  }
};

// list all spend requests for a group (pending, approved, rejected)
exports.getGroupRequests = async (req, res) => {
  try {
    const { groupId } = req.params;
    const requests = await SpendRequest.find({ group: groupId })
      .populate("requestedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ requests });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Could not fetch requests" });
  }
};
