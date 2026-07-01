const Group = require("../models/Group");

// shows the overall group dashboard - pool balance, each member's
// contribution and chore score
exports.getGroupDashboard = async (req, res) => {
  try {
    const { groupId } = req.params;

    const group = await Group.findById(groupId).populate("members.user", "name email");
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    res.status(200).json({
      groupName: group.name,
      poolBalance: group.poolBalance,
      members: group.members,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Could not load dashboard" });
  }
};

// this is the "chore-weighted" part - if the group needs to collect a
// certain amount for next month, this splits it so people who did more
// chores pay a little less, and people who did fewer chores pay a bit more
// (instead of just splitting everything equally like normal splitting apps)
exports.getSuggestedContribution = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { targetAmount } = req.query;

    if (!targetAmount) {
      return res.status(400).json({ message: "Provide targetAmount as query param" });
    }

    const total = Number(targetAmount);
    const group = await Group.findById(groupId).populate("members.user", "name email");
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const members = group.members;

    // if nobody has done any chores yet, just split equally
    const totalChorePoints = members.reduce((sum, m) => sum + m.choreScore, 0);

    let result = [];

    if (totalChorePoints === 0) {
      const equalShare = total / members.length;
      result = members.map((m) => ({
        name: m.user.name,
        choreScore: m.choreScore,
        suggestedAmount: Math.round(equalShare),
      }));
    } else {
      // members with higher chore score get a smaller weight, so they pay less
      // we do this by using (maxScore - score + 1) as the "weight" for how much they owe
      const maxScore = Math.max(...members.map((m) => m.choreScore));
      const weights = members.map((m) => maxScore - m.choreScore + 1);
      const totalWeight = weights.reduce((a, b) => a + b, 0);

      result = members.map((m, i) => {
        const share = (weights[i] / totalWeight) * total;
        return {
          name: m.user.name,
          choreScore: m.choreScore,
          suggestedAmount: Math.round(share),
        };
      });
    }

    res.status(200).json({ targetAmount: total, breakdown: result });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Could not calculate suggested contribution" });
  }
};
