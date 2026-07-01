const mongoose = require("mongoose");

// simple log of chores done by a group member. every time a chore is
// added, we give that member some points (choreScore) which is used
// later to figure out how much they should contribute to the pool
const choreSchema = new mongoose.Schema({
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Group",
    required: true,
  },
  doneBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  task: {
    type: String,
    required: true, // e.g "cleaned the kitchen", "bought groceries"
  },
  points: {
    type: Number,
    default: 5, // simple fixed points for now, could be made dynamic later
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Chore", choreSchema);
