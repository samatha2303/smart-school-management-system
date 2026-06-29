const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    subject: String,

    qualification: String,

    experience: Number,

    phone: String,

    section:String,
    
    address: String,

    assignedClass: String,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Teacher", teacherSchema);