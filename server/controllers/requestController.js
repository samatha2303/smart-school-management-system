const Request = require("../models/Request");
const User = require("../models/User");
const { createNotification } = require("../utils/notificationService");

// Teacher sends request
const createRequest = async (req, res) => {

  try {

    const request = await Request.create({
      ...req.body,
      teacher: req.user._id,
    });

    const admins = await User.find({
      role: "admin",
    });

    await Promise.all(
      admins.map((admin) =>
        createNotification({
          recipient: admin._id,
          title: "New teacher request",
          message: `${req.user.name} submitted a student request.`,
          type: "request",
        })
      )
    );

    res.status(201).json({
      message: "Request Sent Successfully",
      request,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

// Admin views requests
const getRequests = async (req, res) => {

  try {

    const requests = await Request.find()
      .populate("teacher", "name email");

    res.json(requests);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

// Admin Approves / Rejects
const updateRequestStatus = async (req, res) => {

  try {
    const allowedStatuses = ["Approved", "Rejected"];

    if (!allowedStatuses.includes(req.body.status)) {
      return res.status(400).json({
        message: "Status must be Approved or Rejected",
      });
    }

    const request = await Request.findByIdAndUpdate(
      req.params.id,
      {
        status: req.body.status,
      },
      {
        new: true,
      }
    );

    if (!request) {
      return res.status(404).json({
        message: "Request Not Found",
      });
    }

    await createNotification({
      recipient: request.teacher,
      title: `Request ${request.status}`,
      message: `Your request for ${request.studentName} was ${request.status.toLowerCase()}.`,
      type: "request",
    });

    res.json({
      message: "Request Updated",
      request,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

module.exports = {
  createRequest,
  getRequests,
  updateRequestStatus,
};
