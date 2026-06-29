const Teacher = require("../models/Teacher");
const User = require("../models/User");

// Add Teacher Details
const addTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.create(req.body);

    res.status(201).json({
      message: "Teacher Added Successfully",
      teacher,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get All Teachers
const getTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.find().populate(
      "user",
      "name email role"
    );

    res.json(teachers);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get Teacher By ID
const getTeacherById = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id).populate(
      "user",
      "name email role"
    );

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher Not Found",
      });
    }

    res.json(teacher);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update Teacher
const updateTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({
      message: "Teacher Updated Successfully",
      teacher,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete Teacher
const deleteTeacher = async (req, res) => {
  try {
    await Teacher.findByIdAndDelete(req.params.id);

    res.json({
      message: "Teacher Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  addTeacher,
  getTeachers,
  getTeacherById,
  updateTeacher,
  deleteTeacher,
};