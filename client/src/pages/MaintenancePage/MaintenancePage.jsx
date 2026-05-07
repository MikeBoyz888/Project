import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import * as contactApi from "../../api/contact";
import { useTheme } from "../../contexts/ThemeContext";
import "./MaintenancePage.scss";

function MaintenancePage({ message }) {
  const { theme } = useTheme();
  const [formData, setFormData] = useState({ name: "", phone: "", message: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmitContact = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      toast.error("Vui lòng nhập tên và số điện thoại");
      return;
    }
    setLoading(true);
    try {
      const res = await contactApi.createContact({
        ...formData,
        productName: "Liên hệ từ trang bảo trì",
      });
      if (res.success) {
        toast.success("Đã gửi liên hệ thành công!");
        setFormData({ name: "", phone: "", message: "" });
      } else {
        toast.error(res.mes || "Gửi thất bại");
      }
    } catch (error) {
      toast.error("Lỗi kết nối");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="maintenance-page"
      style={{
        background: theme?.backgroundColor || "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        fontFamily: theme?.fontFamily || "-apple-system, sans-serif"
      }}
    >
      <div 
        className="maintenance-container"
        style={{
          background: theme?.surfaceColor || "white",
          borderRadius: `${theme?.borderRadius || 12}px`,
          borderColor: theme?.borderColor || "transparent",
          borderWidth: "1px",
          borderStyle: "solid"
        }}
      >
        <div className="maintenance-icon">🔧</div>
        <h1 style={{ color: theme?.textColor || "#333" }}>Hệ thống đang bảo trì</h1>
        <p className="maintenance-message" style={{ color: theme?.textSecondaryColor || "#666" }}>
          {message || "Chúng tôi sẽ quay lại sớm. Vui lòng thử lại sau."}
        </p>
        <div className="maintenance-loader">
          <div className="loader-dot" style={{ background: theme?.primaryColor || "#667eea" }}></div>
          <div className="loader-dot" style={{ background: theme?.primaryColor || "#667eea" }}></div>
          <div className="loader-dot" style={{ background: theme?.primaryColor || "#667eea" }}></div>
        </div>
        <div style={{ marginTop: "30px", width: "100%", maxWidth: "400px", textAlign: "left" }}>
          <h3 style={{ color: theme?.textColor || "#333", marginBottom: "15px", textAlign: "center" }}>Để lại thông tin liên hệ</h3>
          <form onSubmit={handleSubmitContact} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <input 
              style={{ 
                padding: "10px", 
                borderRadius: `${theme?.borderRadius || 6}px`, 
                border: `1px solid ${theme?.borderColor || "#ddd"}`, 
                outline: "none",
                background: theme?.inputBackgroundColor || "#fff",
                color: theme?.inputTextColor || "#333"
              }}
              type="text" placeholder="Tên của bạn *" 
              value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
            />
            <input 
              style={{ 
                padding: "10px", 
                borderRadius: `${theme?.borderRadius || 6}px`, 
                border: `1px solid ${theme?.borderColor || "#ddd"}`, 
                outline: "none",
                background: theme?.inputBackgroundColor || "#fff",
                color: theme?.inputTextColor || "#333"
              }}
              type="text" placeholder="Số điện thoại *" 
              value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} 
            />
            <textarea 
              style={{ 
                padding: "10px", 
                borderRadius: `${theme?.borderRadius || 6}px`, 
                border: `1px solid ${theme?.borderColor || "#ddd"}`, 
                outline: "none", resize: "none",
                background: theme?.inputBackgroundColor || "#fff",
                color: theme?.inputTextColor || "#333"
              }}
              placeholder="Nội dung cần liên hệ" rows="3"
              value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} 
            />
            <button 
              type="submit" 
              disabled={loading}
              style={{ 
                padding: "12px", 
                borderRadius: `${theme?.borderRadius || 6}px`, 
                border: "none", 
                backgroundColor: theme?.primaryColor || "#ff6c00", 
                color: theme?.buttonPrimaryText || "white", 
                fontWeight: "bold", 
                cursor: "pointer", 
                marginTop: "5px" 
              }}
            >
              {loading ? "Đang gửi..." : "Gửi liên hệ"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default MaintenancePage;
