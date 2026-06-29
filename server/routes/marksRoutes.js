const express = require("express");

const router = express.Router();

const {

    addMarks,
    getMarks,
    getStudentMarks,
    updateMarks,
    deleteMarks,

} = require("../controllers/marksController");

const protect = require("../middleware/authMiddleware");

const {

    adminOnly,
    teacherOnly,

} = require("../middleware/roleMiddleware");

router.post("/", protect, teacherOnly, addMarks);

router.get("/", protect, getMarks);

router.get("/student/:studentId", protect, getStudentMarks);

router.put("/:id", protect, teacherOnly, updateMarks);

router.delete("/:id", protect, adminOnly, deleteMarks);

module.exports = router;