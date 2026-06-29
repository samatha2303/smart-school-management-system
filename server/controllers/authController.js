const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const { authPayload } = require("../utils/generateToken");

// Register Teacher (Admin Only)
const registerTeacher = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({
        message: "Name, email, and a 6+ character password are required",
      });
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const teacher = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "teacher",
    });

    res.status(201).json({
      message: "Teacher Registered Successfully",
      teacher: {
        _id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        role: teacher.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Login (Admin & Teacher)
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json(authPayload(user));
    } else {
      res.status(401).json({
        message: "Invalid Email or Password",
      });
    }
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const refreshUserToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        message: "Refresh token required",
      });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.id);

    if (
      !user ||
      decoded.type !== "refresh" ||
      decoded.version !== user.refreshTokenVersion
    ) {
      return res.status(401).json({
        message: "Refresh token invalid",
      });
    }

    res.json(authPayload(user));
  } catch (error) {
    res.status(401).json({
      message: "Refresh token expired",
    });
  }
};

const logoutUser = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $inc: {
        refreshTokenVersion: 1,
      },
    });

    res.json({
      message: "Logged out successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getMe = async (req, res) => {
  res.json(req.user);
};

const updateMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;

    await user.save();

    res.json(authPayload(user));
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const uploadAvatar = async (req, res) => {
  try {
    const { fileName, dataUrl } = req.body;

    if (!dataUrl || !dataUrl.startsWith("data:image/")) {
      return res.status(400).json({
        message: "Image data is required",
      });
    }

    const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);

    if (!match) {
      return res.status(400).json({
        message: "Only PNG, JPG, or WEBP images are allowed",
      });
    }

    const ext = match[1] === "jpeg" ? "jpg" : match[1];
    const buffer = Buffer.from(match[2], "base64");

    if (buffer.length > 2 * 1024 * 1024) {
      return res.status(400).json({
        message: "Image must be 2MB or smaller",
      });
    }

    const uploadDir = path.join(__dirname, "..", "uploads", "avatars");
    fs.mkdirSync(uploadDir, {
      recursive: true,
    });

    const safeOriginalName = (fileName || "avatar").replace(/[^a-z0-9.-]/gi, "_");
    const baseName = path.parse(safeOriginalName).name || "avatar";
    const safeName = `${req.user._id}-${Date.now()}-${baseName}.${ext}`;
    const filePath = path.join(uploadDir, safeName);

    fs.writeFileSync(filePath, buffer);

    const avatarUrl = `/uploads/avatars/${safeName}`;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        avatarUrl,
      },
      {
        new: true,
      }
    );

    res.json(authPayload(user));
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  registerTeacher,
  loginUser,
  refreshUserToken,
  logoutUser,
  getMe,
  updateMe,
  uploadAvatar,
};
