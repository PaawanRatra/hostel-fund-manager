const Group = require("../models/Group");
const FundContribution = require("../models/FundContribution");
const User = require("../models/User");

// creates a new group, the person creating it becomes the first member
exports.createGroup = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Group name is required" });
    }

    const newGroup = await Group.create({
      name: name,
      createdBy: req.userId,
      members: [{ user: req.userId, totalContributed: 0, choreScore: 0 }],
    });

    res.status(201).json({ message: "Group created", group: newGroup });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Could not create group" });
  }
};

// add a roommate to the group using their email (they must have already signed up)
exports.addMember = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Please provide the email of the user to add" });
    }

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    // find the user by their email
    const userToAdd = await User.findOne({ email: email.toLowerCase() });
    if (!userToAdd) {
      return res.status(404).json({ message: "No user found with this email. They need to sign up first." });
    }

    // check if already a member
    const alreadyMember = group.members.find(
      (m) => m.user.toString() === userToAdd._id.toString()
    );
    if (alreadyMember) {
      return res.status(400).json({ message: "User already in this group" });
    }

    group.members.push({ user: userToAdd._id, totalContributed: 0, choreScore: 0 });
    await group.save();

    res.status(200).json({ message: `${userToAdd.name} added to the group`, group: group });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Could not add member" });
  }
};

// get all groups the logged in user is part of
exports.getMyGroups = async (req, res) => {
  try {
    const groups = await Group.find({ "members.user": req.userId }).populate(
      "members.user",
      "name email"
    );
    res.status(200).json({ groups: groups });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Could not fetch groups" });
  }
};

// someone puts money into the shared pool
exports.contribute = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { amount, note } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Enter a valid amount" });
    }

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    // only actual members of the group should be able to contribute to its pool
    const member = group.members.find((m) => m.user.toString() === req.userId);
    if (!member) {
      return res.status(403).json({ message: "You are not a member of this group" });
    }

    // update pool balance
    group.poolBalance += amount;
    member.totalContributed += amount;

    await group.save();

    // also log this contribution for history
    await FundContribution.create({
      group: groupId,
      contributedBy: req.userId,
      amount: amount,
      note: note || "",
    });

    res.status(200).json({ message: "Contribution added", poolBalance: group.poolBalance });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Could not add contribution" });
  }
};
