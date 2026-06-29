const jwt = require("jsonwebtoken");

const generateAccessToken = (user) =>
  jwt.sign(
    {
      id: user._id,
      role: user.role,
      type: "access",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    }
  );

const generateRefreshToken = (user) =>
  jwt.sign(
    {
      id: user._id,
      role: user.role,
      version: user.refreshTokenVersion || 0,
      type: "refresh",
    },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
    }
  );

const authPayload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatarUrl: user.avatarUrl || "",
  token: generateAccessToken(user),
  refreshToken: generateRefreshToken(user),
});

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  authPayload,
};
