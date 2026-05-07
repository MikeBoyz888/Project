import React, { useState, useEffect, useRef, useCallback } from "react";
import { IoNotificationsOutline } from "react-icons/io5";
import { FiPackage, FiMessageSquare, FiInfo, FiCheckCircle } from "react-icons/fi";
import { getNotifications, markAsRead, markAllAsRead } from "../../../api/notification";
import io from "socket.io-client";
import "./NotificationBell.scss";

const ENDPOINT = process.env.REACT_APP_SOCKET_URL;

const typeIcons = {
  order: <FiPackage size={18} />,
  contact: <FiMessageSquare size={18} />,
  system: <FiInfo size={18} />,
};

const typeColors = {
  order: "#4caf50",
  contact: "#2196f3",
  system: "#ff9800",
};

// Menu case mapping (AminItem.jsx)
const TYPE_TO_MENU = {
  order: 5,    // case 5 = Order
  contact: 12, // case 12 = AdminContact
};

function NotificationBell({ setActiveMenu }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isShaking, setIsShaking] = useState(false); // 🔔 Rung chuông khi nhận thông báo mới
  const dropdownRef = useRef(null);
  const socketRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getNotifications(1, 30);
      if (res.success) {
        setNotifications(res.data);
        setUnreadCount(res.unreadCount);
      }
    } catch (err) {
      console.log("Fetch notifications error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // ─── Socket realtime listener ───────────────────────────────────────────────
  useEffect(() => {
    if (!ENDPOINT) return;

    // FIX: thêm withCredentials để gửi cookie cùng request
    socketRef.current = io(ENDPOINT, {
      withCredentials: true,
      transports: ["websocket", "polling"], // ưu tiên websocket trước
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current.on("connect", () => {
      console.log("[NotificationBell] Socket connected:", socketRef.current.id);
      // Join admin room ngay sau khi connect thành công
      socketRef.current.emit("joinAdmin");
    });

    socketRef.current.on("connect_error", (err) => {
      console.warn("[NotificationBell] Socket connect error:", err.message);
    });

    socketRef.current.on("newNotification", (notification) => {
      console.log("[NotificationBell] Nhận thông báo mới:", notification);

      // Thêm thông báo mới vào đầu danh sách
      setNotifications((prev) => {
        // Tránh duplicate nếu socket bắn 2 lần
        if (prev.some((n) => n._id === notification._id)) return prev;
        return [notification, ...prev];
      });

      // Tăng badge số lên +1
      setUnreadCount((prev) => prev + 1);

      // 🔔 Rung chuông 1.2 giây
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 1200);

      // 🔊 Âm thanh thông báo
      try {
        const audio = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdG2Jl5uTi3hsYGBxfI+co5yUiHpqYGR2hpWhppuQgXJlYnGDk6CknZOIe25mZnaBkZ6jn5WMgHRsam6Aj5yhnJSLf3RucW+AjZqfm5SMgHdycnGAi5icmZSNhHp1dnl+h5OYl5OPi4R+e3t6foWPlZSSkY2HgoB/f3+ChY2SkI+OjIeEgoKBgYKDhIeKjIuKiomHhYSEg4ODg4SFhYaHh4eHhoaFhYSEhISEhIWFhYaGhoaGhoaFhYWFhYSEhIWFhYWFhYaGhoaGhYWFhQ==");
        audio.volume = 0.3;
        audio.play().catch(() => {});
      } catch (e) {}
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  // Click outside đóng dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.log(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.log(err);
    }
  };

  const handleClickNotification = async (item) => {
    if (!item.isRead) {
      await handleMarkAsRead(item._id);
    }
    const menuTarget = TYPE_TO_MENU[item.type];
    if (menuTarget && setActiveMenu) {
      setActiveMenu(menuTarget);
      setIsOpen(false);
    }
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return "Vừa xong";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} phút trước`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} giờ trước`;
    const days = Math.floor(hours / 24);
    return `${days} ngày trước`;
  };

  return (
    <div className="notification-bell" ref={dropdownRef}>
      <button
        className={`bell-btn ${isShaking ? "bell-shake" : ""}`}
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) fetchNotifications();
        }}
      >
        <IoNotificationsOutline size={22} />
        {unreadCount > 0 && (
          <span className="badge">{unreadCount > 99 ? "99+" : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="dropdown-header">
            <h4>
              Thông báo
              {unreadCount > 0 && (
                <span className="header-count">{unreadCount} chưa đọc</span>
              )}
            </h4>
            {unreadCount > 0 && (
              <button className="mark-all-btn" onClick={handleMarkAllAsRead}>
                <FiCheckCircle size={14} />
                Đọc tất cả
              </button>
            )}
          </div>

          <div className="dropdown-body">
            {loading && notifications.length === 0 ? (
              <div className="empty-state">
                <div className="loading-spinner" />
                <p>Đang tải...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="empty-state">
                <IoNotificationsOutline size={40} />
                <p>Không có thông báo</p>
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item._id}
                  className={`notification-item ${item.isRead ? "" : "unread"}`}
                  onClick={() => handleClickNotification(item)}
                >
                  <div
                    className="notification-icon"
                    style={{ backgroundColor: typeColors[item.type] || "#999" }}
                  >
                    {typeIcons[item.type] || <FiInfo size={18} />}
                  </div>
                  <div className="notification-content">
                    <p className="notification-title">{item.title}</p>
                    <p className="notification-message">{item.message}</p>
                    <span className="notification-time">{timeAgo(item.createdAt)}</span>
                  </div>
                  {!item.isRead && (
                    <div className="unread-dot" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
