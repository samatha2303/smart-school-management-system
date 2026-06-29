const Notification = require("../models/Notification");

const clients = new Map();

const addClient = (userId, res) => {
  const key = String(userId);
  const userClients = clients.get(key) || new Set();

  userClients.add(res);
  clients.set(key, userClients);

  res.on("close", () => {
    userClients.delete(res);

    if (!userClients.size) {
      clients.delete(key);
    }
  });
};

const emitToUser = (userId, notification) => {
  const userClients = clients.get(String(userId));

  if (!userClients) {
    return;
  }

  for (const res of userClients) {
    res.write("event: notification\n");
    res.write(`data: ${JSON.stringify(notification)}\n\n`);
  }
};

const createNotification = async ({
  recipient,
  title,
  message,
  type = "info",
}) => {
  const notification = await Notification.create({
    recipient,
    title,
    message,
    type,
  });

  emitToUser(recipient, notification);

  return notification;
};

module.exports = {
  addClient,
  createNotification,
};
