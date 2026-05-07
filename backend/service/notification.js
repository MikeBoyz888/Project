const Notification = require("../models/Notification");
const { getIO } = require("../config/socket.config");

const createNotification = async ({ type, title, message, data }) => {
  const notification = await Notification.create({ type, title, message, data });
  
  // Emit to admin room
  try {
    const io = getIO();
    io.to("admin").emit("newNotification", notification);
  } catch (err) {
    console.log("Socket emit error:", err.message);
  }

  return notification;
};

const getNotifications = async ({ page = 1, limit = 20 }) => {
  const skip = (page - 1) * limit;
  const notifications = await Notification.find()
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
  const total = await Notification.countDocuments();
  const unreadCount = await Notification.countDocuments({ isRead: false });

  return {
    success: true,
    data: notifications,
    total,
    unreadCount,
  };
};

const markAsRead = async (id) => {
  await Notification.findByIdAndUpdate(id, { isRead: true });
  return { success: true };
};

const markAllAsRead = async () => {
  await Notification.updateMany({ isRead: false }, { isRead: true });
  return { success: true };
};

const deleteNotification = async (id) => {
  await Notification.findByIdAndDelete(id);
  return { success: true };
};

module.exports = {
  createNotification,
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
