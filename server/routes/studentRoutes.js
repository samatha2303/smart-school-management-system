const express = require("express");

const router = express.Router();

const {
  addStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  searchStudent,
} = require("../controllers/studentController");

const protect = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");

// Admin Only
router.post("/", protect, adminOnly, addStudent);

router.put("/:id", protect, adminOnly, updateStudent);

router.delete("/:id", protect, adminOnly, deleteStudent);

// Admin & Teacher
router.get("/", protect, getStudents);

router.get("/search", protect, searchStudent);

router.get("/:id", protect, getStudentById);

module.exports = router;