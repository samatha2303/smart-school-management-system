const express = require("express");

const router = express.Router();

const {
  addTeacher,
  getTeachers,
  getTeacherById,
  updateTeacher,
  deleteTeacher,
} = require("../controllers/teacherController");

const protect = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");

router.post("/", protect, adminOnly, addTeacher);

router.get("/", protect, getTeachers);

router.get("/:id", protect, getTeacherById);

router.put("/:id", protect, adminOnly, updateTeacher);

router.delete("/:id", protect, adminOnly, deleteTeacher);

module.exports = router;