const mongoose = require("mongoose");

// when someone wants to spend money from the group pool, they raise a
// request first. other members can approve/reject it. money only leaves
// the pool once it gets approved (this is different from normal splitwise
// style apps where the expense is already added after it happened)
const approvalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  decision: {
    type: String,
    enum: ["approved", "rejected"],
  },
  decidedAt: {
    type: Date,
    default: Date.now,
  },
});

const spendRequestSchema = new mongoose.Schema({
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Group",
    required: true,
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  approvals: [approvalSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("SpendRequest", spendRequestSchema);
