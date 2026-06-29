const mongoose = require("mongoose");

const marksSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
    },

    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    subject: String,

    marks: Number,

    examType: String,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Marks", marksSchema);