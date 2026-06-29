const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Get Admin Profile
const getProfile = async (req, res) => {
  try {

    const admin = await User.findById(req.user._id).select("-password");

    res.json(admin);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

// Update Profile
const updateProfile = async (req, res) => {

  try {

    const admin = await User.findById(req.user._id);

    admin.name = req.body.name || admin.name;

    admin.email = req.body.email || admin.email;

    await admin.save();

    res.json({
      message: "Profile Updated Successfully",
      admin,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

// Change Password
const changePassword = async (req, res) => {

  try {

    const { oldPassword, newPassword } = req.body;

    const admin = await User.findById(req.user._id);

    const match = await bcrypt.compare(
      oldPassword,
      admin.password
    );

    if (!match) {
      return res.status(400).json({
        message: "Old Password Incorrect",
      });
    }

    admin.password = await bcrypt.hash(newPassword, 10);

    await admin.save();

    res.json({
      message: "Password Changed Successfully",
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
};