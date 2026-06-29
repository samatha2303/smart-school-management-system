const Timetable = require("../models/Timetable");

// Add Timetable
const addTimetable = async (req, res) => {
  try {

    const timetable = await Timetable.create(req.body);

    res.status(201).json({
      message: "Timetable Added Successfully",
      timetable,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

// Get Timetable
const getTimetable = async (req, res) => {

  try {

    const timetable = await Timetable.find()
      .populate("teacher", "name email");

    res.json(timetable);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

// Update Timetable
const updateTimetable = async (req, res) => {

  try {

    const timetable = await Timetable.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({
      message: "Timetable Updated Successfully",
      timetable,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

// Delete Timetable
const deleteTimetable = async (req, res) => {

  try {

    await Timetable.findByIdAndDelete(req.params.id);

    res.json({
      message: "Timetable Deleted Successfully",
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

module.exports = {
  addTimetable,
  getTimetable,
  updateTimetable,
  deleteTimetable,
};