const mongoose = require("mongoose");

const timetableSchema = new mongoose.Schema(
  {
    class: String,

    section: String,

    day: String,

    period: String,

    subject: String,

    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Timetable", timetableSchema);