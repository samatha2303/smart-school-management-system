const express = require("express");

const router = express.Router();

const {
  addTimetable,
  getTimetable,
  updateTimetable,
  deleteTimetable,
} = require("../controllers/timetableController");

const protect = require("../middleware/authMiddleware");
const {
  adminOnly,
} = require("../middleware/roleMiddleware");

router.post("/", protect, adminOnly, addTimetable);

router.get("/", protect, getTimetable);

router.put("/:id", protect, adminOnly, updateTimetable);

router.delete("/:id", protect, adminOnly, deleteTimetable);

module.exports = router;