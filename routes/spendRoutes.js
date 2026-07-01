const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const {
  createRequest,
  decideRequest,
  getGroupRequests,
} = require("../controllers/spendController");

router.post("/:groupId/request", protect, createRequest);
router.put("/decide/:requestId", protect, decideRequest);
router.get("/:groupId/requests", protect, getGroupRequests);

module.exports = router;
