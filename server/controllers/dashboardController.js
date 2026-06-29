const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const Attendance = require("../models/Attendance");
const Request = require("../models/Request");

const getDashboard = async (req, res) => {
  try {

    const totalStudents = await Student.countDocuments();

    const totalTeachers = await Teacher.countDocuments();

    const totalAttendance = await Attendance.countDocuments({
      status: "Present",
    });

    const totalAbsent = await Attendance.countDocuments({
      status: "Absent",
    });

    const pendingRequests = await Request.countDocuments({
      status: "Pending",
    });

    res.json({
      totalStudents,
      totalTeachers,
      totalAttendance,
      totalAbsent,
      pendingRequests,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

module.exports = {
  getDashboard,
};