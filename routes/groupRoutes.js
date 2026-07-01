const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const {
  createGroup,
  addMember,
  getMyGroups,
  contribute,
} = require("../controllers/groupController");

router.post("/", protect, createGroup);
router.get("/my-groups", protect, getMyGroups);
router.post("/:groupId/add-member", protect, addMember);
router.post("/:groupId/contribute", protect, contribute);

module.exports = router;
