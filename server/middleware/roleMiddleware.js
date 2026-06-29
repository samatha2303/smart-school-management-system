const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({
      message: "Admin Access Only",
    });
  }
};

const teacherOnly = (req, res, next) => {
  if (req.user && req.user.role === "teacher") {
    next();
  } else {
    res.status(403).json({
      message: "Teacher Access Only",
    });
  }
};

module.exports = {
  adminOnly,
  teacherOnly,
};
