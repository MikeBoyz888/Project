const router = require("express").Router();
const { verifyToken, hasPermission } = require("../middleware/auth");
const NotificationController = require("../controller/notification");

// Xem thông báo - cần quyền notifications.read
router.get("/", verifyToken, hasPermission("notifications.read"), NotificationController.getNotifications);

// Đánh dấu tất cả đã đọc
router.put("/read-all", verifyToken, hasPermission("notifications.read"), NotificationController.markAllAsRead);

// Đánh dấu 1 thông báo đã đọc
router.put("/:id/read", verifyToken, hasPermission("notifications.read"), NotificationController.markAsRead);

// Xóa thông báo - cần quyền notifications.delete
router.delete("/:id", verifyToken, hasPermission("notifications.delete"), NotificationController.deleteNotification);

module.exports = router;
