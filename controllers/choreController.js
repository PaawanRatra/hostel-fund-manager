const Chore = require("../models/Chore");
const Group = require("../models/Group");

// log a chore that someone did, and give them some points for it
exports.addChore = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { task, points } = req.body;

    if (!task) {
      return res.status(400).json({ message: "Please describe the chore" });
    }

    const chorePoints = points || 5; // default points if not given

    const chore = await Chore.create({
      group: groupId,
      doneBy: req.userId,
      task: task,
      points: chorePoints,
    });

    // update the member's chore score inside the group too
    const group = await Group.findById(groupId);
    const member = group.members.find((m) => m.user.toString() === req.userId);
    if (member) {
      member.choreScore += chorePoints;
      await group.save();
    }

    res.status(201).json({ message: "Chore logged", chore });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Could not log chore" });
  }
};

exports.getGroupChores = async (req, res) => {
  try {
    const { groupId } = req.params;
    const chores = await Chore.find({ group: groupId })
      .populate("doneBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ chores });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Could not fetch chores" });
  }
};
