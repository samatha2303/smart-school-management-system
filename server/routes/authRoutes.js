const express = require("express");

const router = express.Router();

const {
  registerTeacher,
  loginUser,
  refreshUserToken,
  logoutUser,
  getMe,
  updateMe,
  uploadAvatar,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");

// Admin creates Teacher
router.post("/register", protect, adminOnly, registerTeacher);

// Login
router.post("/login", loginUser);

router.post("/refresh", refreshUserToken);

router.post("/logout", protect, logoutUser);

router.get("/me", protect, getMe);

router.put("/me", protect, updateMe);

router.put("/me/avatar", protect, uploadAvatar);

module.exports = router;
