const jwt = require("jsonwebtoken");
const User = require("../models/User");

const loadUserFromToken = async (token, secret) => {
  const decoded = jwt.verify(token, secret);
  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    return null;
  }

  return { decoded, user };
};

const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";

    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Not Authorized",
      });
    }

    const token = header.split(" ")[1];
    const result = await loadUserFromToken(token, process.env.JWT_SECRET);

    if (!result || result.decoded.type !== "access") {
      return res.status(401).json({
        message: "Not Authorized",
      });
    }

    req.user = result.user;
    next();
  } catch (error) {
    res.status(401).json({
      message: "Token Failed",
    });
  }
};

const protectSse = async (req, res, next) => {
  try {
    const token = req.query.token;

    if (!token) {
      return res.status(401).json({
        message: "Not Authorized",
      });
    }

    const result = await loadUserFromToken(token, process.env.JWT_SECRET);

    if (!result || result.decoded.type !== "access") {
      return res.status(401).json({
        message: "Not Authorized",
      });
    }

    req.user = result.user;
    next();
  } catch (error) {
    res.status(401).json({
      message: "Token Failed",
    });
  }
};

module.exports = protect;
module.exports.protectSse = protectSse;
