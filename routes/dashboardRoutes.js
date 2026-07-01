const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const {
  getGroupDashboard,
  getSuggestedContribution,
} = require("../controllers/dashboardController");

router.get("/:groupId", protect, getGroupDashboard);
router.get("/:groupId/suggested-contribution", protect, getSuggestedContribution);

module.exports = router;
