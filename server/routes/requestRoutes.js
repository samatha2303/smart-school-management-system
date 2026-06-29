const express = require("express");

const router = express.Router();

const {
  createRequest,
  getRequests,
  updateRequestStatus,
} = require("../controllers/requestController");

const protect = require("../middleware/authMiddleware");

const {
  adminOnly,
  teacherOnly,
} = require("../middleware/roleMiddleware");

// Teacher
router.post("/", protect, teacherOnly, createRequest);

// Admin
router.get("/", protect, adminOnly, getRequests);

router.put("/:id", protect, adminOnly, updateRequestStatus);

module.exports = router;