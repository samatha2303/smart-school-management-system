const Marks = require("../models/Marks");

// Add Marks
const addMarks = async (req, res) => {
  try {

    const marks = await Marks.create({
      ...req.body,
      teacher: req.user._id,
    });

    res.status(201).json({
      message: "Marks Added Successfully",
      marks,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

// Get All Marks
const getMarks = async (req, res) => {

  try {

    const marks = await Marks.find()
      .populate("student", "name rollNumber class section")
      .populate("teacher", "name");

    res.json(marks);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

// Get Marks of One Student
const getStudentMarks = async (req, res) => {

  try {

    const marks = await Marks.find({
      student: req.params.studentId,
    });

    res.json(marks);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

// Update Marks
const updateMarks = async (req, res) => {

  try {

    const marks = await Marks.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({
      message: "Marks Updated Successfully",
      marks,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

// Delete Marks
const deleteMarks = async (req, res) => {

  try {

    await Marks.findByIdAndDelete(req.params.id);

    res.json({
      message: "Marks Deleted Successfully",
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

module.exports = {
  addMarks,
  getMarks,
  getStudentMarks,
  updateMarks,
  deleteMarks,
};