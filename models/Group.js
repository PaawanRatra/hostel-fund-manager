const mongoose = require("mongoose");

// each member of a group has how much they've put in the pool
// and a "choreScore" - basically points for doing chores like cleaning,
// buying stuff etc. more points = did more work = should pay less
const memberSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  totalContributed: {
    type: Number,
    default: 0,
  },
  choreScore: {
    type: Number,
    default: 0,
  },
});

const groupSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  members: [memberSchema],
  poolBalance: {
    type: Number,
    default: 0, // this is how much money is currently in the group's fund
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Group", groupSchema);
