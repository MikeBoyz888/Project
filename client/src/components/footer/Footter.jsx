import React, { useState } from "react";
import { toast } from "react-toastify";
import * as contactApi from "../../api/contact";
import "./Fotter.scss";
import Logo from "../../styles/image/Logo.png";
import { FaFacebookF, FaYoutube } from "react-icons/fa";
import { SiZalo } from "react-icons/si";
import image1 from "../../styles/image/certify-bct.png";
import image2 from "../../styles/image/_dmca_premi_badge_4.png";
import image3 from "../../styles/image/handle_cert.png";
import { useSettings } from "../../contexts/SettingsContext";

export default function Footter() {
  const { settings } = useSettings();
  const [formData, setFormData] = useState({ name: "", phone: "", message: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmitContact = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      toast.error("Vui lòng nhập tên và SĐT");
      return;
    }
    setLoading(true);
    try {
      const res = await contactApi.createContact({ ...formData, productName: "Liên hệ từ Footer" });
      if (res.success) {
        toast.success("Đã gửi liên hệ thành công!");
        setFormData({ name: "", phone: "", message: "" });
      } else {
        toast.error("Gửi thất bại");
      }
    } catch (err) {
      toast.error("Lỗi kết nối");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="footer">
      <div className="content">
        <div className="footer--top">
          <div className="footer--top--name">
            {(settings?.websiteName || "TopPhone").split("").map((char, idx) => (
              <p key={idx} style={{ color: ["red", "green", "blue", "pink", "purple"][idx % 5] }}>
                {char}
              </p>
            ))}
          </div>
          <div className="footer--top--logo">
            <img src={settings?.websiteLogo || Logo} className="right--image" alt="Logo" />
          </div>
        </div>
        <div className="footer--center">
          <div className="footer--center--column">
            <p className="name">Tổng đài</p>
            <p className="point">Mua hàng: {settings?.companyPhone || "1900.9696.42"} (7:30 - 22:00)</p>
            <p className="point">Khiếu nại: {settings?.companyPhone || "1900.9868.43"} (8:00 - 21:30)</p>
            <p style={{ color: "#ccc" }}>Kết nối với chúng tôi</p>
            <div className="footer--center--column--listIcon">
              <div className="footer--center--column--listIcon--item">
                <FaFacebookF className="footer--center--column--listIcon--item--icon" />
              </div>
              <div className="footer--center--column--listIcon--item">
                <FaYoutube className="footer--center--column--listIcon--item--icon" />
              </div>
              <div className="footer--center--column--listIcon--item">
                <SiZalo className="footer--center--column--listIcon--item--icon" />
              </div>
            </div>
          </div>
          <div className="footer--center--column">
            <p className="name">Hệ thống cửa hàng</p>
            <p className="point">Xem 97 cửa hàng</p>
            <p className="point">Nội quy cửa hàng</p>
            <p className="point">Chất lượng phục vụ</p>
            <p className="point">Chính sách bảo hành & đổi trả</p>
          </div>
          <div className="footer--center--column">
            <p className="name">Hỗ trợ khách hàng</p>
            <p className="point"> Điều kiện giao dịch chung</p>
            <p className="point">Hướng dẫn mua hàng online</p>
            <p className="point">Chính sách giao hàng</p>
            <p className="point">Hướng dẫn thanh toán</p>
          </div>
          <div className="footer--center--column" style={{ minWidth: 200 }}>
            <p className="name">Gửi góp ý, khiếu nại</p>
            <form onSubmit={handleSubmitContact} style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "10px" }}>
              <input 
                type="text" placeholder="Tên của bạn *" 
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                style={{ width: "100%", boxSizing: "border-box", padding: "8px", borderRadius: `${settings?.theme?.borderRadius || 4}px`, border: `1px solid ${settings?.theme?.borderColor || "#444"}`, backgroundColor: settings?.theme?.inputBackgroundColor || settings?.theme?.footerBackgroundColor || "#111", color: settings?.theme?.footerTextColor || "#fff", outline: "none", fontSize: "13px" }}
              />
              <input 
                type="text" placeholder="Số điện thoại *" 
                value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                style={{ width: "100%", boxSizing: "border-box", padding: "8px", borderRadius: `${settings?.theme?.borderRadius || 4}px`, border: `1px solid ${settings?.theme?.borderColor || "#444"}`, backgroundColor: settings?.theme?.inputBackgroundColor || settings?.theme?.footerBackgroundColor || "#111", color: settings?.theme?.footerTextColor || "#fff", outline: "none", fontSize: "13px" }}
              />
              <textarea 
                placeholder="Nội dung cần hỗ trợ" rows="2"
                value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})}
                style={{ width: "100%", boxSizing: "border-box", padding: "8px", borderRadius: `${settings?.theme?.borderRadius || 4}px`, border: `1px solid ${settings?.theme?.borderColor || "#444"}`, backgroundColor: settings?.theme?.inputBackgroundColor || settings?.theme?.footerBackgroundColor || "#111", color: settings?.theme?.footerTextColor || "#fff", outline: "none", resize: "none", fontSize: "13px" }}
              />
              <button 
                type="submit" disabled={loading}
                style={{ padding: "8px", borderRadius: `${settings?.theme?.borderRadius || 4}px`, border: "none", backgroundColor: settings?.theme?.buttonPrimaryBg || settings?.theme?.primaryColor || "#ff6c00", color: settings?.theme?.buttonPrimaryText || "#ffffff", fontWeight: "bold", cursor: "pointer", fontSize: "13px", transition: "opacity 0.2s", opacity: loading ? 0.7 : 1 }}
              >
                {loading ? "Đang gửi..." : "Gửi ngay"}
              </button>
            </form>
          </div>
        </div>
        <div className="footer--bottom">
          <div className="footer--bottom--left">
            <p>© 2018. Công ty cổ phần {settings?.websiteName || "TopPhone"}. GPDKKD: 0303217354 do sở KH & ĐT TP.HCM</p>
            <p>© 2018. Công ty cổ phần {settings?.websiteName || "TopPhone"}. GPDKKD: 0303217354 do sở KH & ĐT TP.HCM</p>
            <p>Địa chỉ: {settings?.companyAddress || "128 Trần Quang Khải, P.Tân Định, Q.1, TP. Hồ Chí Minh"}. Điện thoại: {settings?.companyPhone || "028 38125960"}.</p>
            <p>Chịu trách nhiệm nội dung: Huỳnh Văn Tốt. Email: {settings?.companyEmail || "huynhA@topPhone.com"}.</p>
          </div>
          <div className="footer--bottom--right">
            <span>
              <img src={image1} alt="" />
            </span>
            <span>
              <img src={image3} alt="" />
            </span>
            <span>
              <img src={image2} alt="" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
