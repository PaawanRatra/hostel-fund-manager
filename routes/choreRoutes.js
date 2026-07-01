const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const { addChore, getGroupChores } = require("../controllers/choreController");

router.post("/:groupId/add", protect, addChore);
router.get("/:groupId", protect, getGroupChores);

module.exports = router;
