const express = require("express");

const router = express.Router();

const {
  markAttendance,
  getAttendance,
  getStudentAttendance,
  updateAttendance,
  deleteAttendance,
} = require("../controllers/attendanceController");

const protect = require("../middleware/authMiddleware");
const {
  adminOnly,
  teacherOnly,
} = require("../middleware/roleMiddleware");

// Teacher
router.post("/", protect, teacherOnly, markAttendance);

router.put("/:id", protect, teacherOnly, updateAttendance);

// Admin & Teacher
router.get("/", protect, getAttendance);

router.get("/student/:studentId", protect, getStudentAttendance);

// Admin
router.delete("/:id", protect, adminOnly, deleteAttendance);

module.exports = router;