import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Layout, Menu } from "antd";
import { FaRegUser } from "react-icons/fa";
import { isAdmin, hasPermission } from "../../helper/roleHelper";
import { sidebar } from "../../static/Admin";
import { useLogo } from "../../hooks/useLogo";
import { useSettings } from "../../contexts/SettingsContext";
import NotificationBell from "./NotificationBell/NotificationBell";

const { Header, Sider, Content } = Layout;

function LayoutAdmin({ children, activeMenu = 1, setActiveMenu }) {
  const { user } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const logo = useLogo();
  const { settings: siteSettings } = useSettings();

  useEffect(() => {
    if (!user || !isAdmin(user?.role)) {
      navigate("/");
    }
  }, [user, navigate]);

  if (!user || !isAdmin(user?.role)) {
    return null;
  }

  const menuItems = sidebar.map((item, index) => ({
    key: String(index + 1),
    icon: <item.icon size={20} />,
    label: item.name,
    onClick: () => setActiveMenu && setActiveMenu(index + 1),
  }));

  return (
    <Layout className="admin-container" style={{ minHeight: "100vh" }}>
      <Header style={{ position: 'sticky', top: 0, zIndex: 999, width: '100%', display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 30px", backgroundColor: "#fff", borderBottom: "1px solid #f0f0f0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }} onClick={() => navigate("/")}>
          <img src={logo} style={{ width: 40, height: 40, borderRadius: 8, objectFit: "cover" }} alt="Logo" />
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", lineHeight: 1.2 }}>
            <p style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#000" }}>{siteSettings?.websiteName || "TopPhone"}</p>
            <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: "#666" }}>Quản Lý</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {hasPermission(user, "notifications.read") && (
            <NotificationBell setActiveMenu={setActiveMenu} />
          )}
          <div style={{ width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", backgroundColor: "#f0f0f0", border: "1px solid #d9d9d9", overflow: "hidden" }}>
            {user?.avatar ? (
              <img src={user.avatar} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <FaRegUser size={18} />
            )}
          </div>
          <span style={{ fontWeight: 600, color: "#000" }}>{user?.name}</span>
        </div>
      </Header>
      <Layout>
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          width={250}
          style={{ overflow: 'auto', height: 'calc(100vh - 64px)', position: 'sticky', top: 64, left: 0, bottom: 0, backgroundColor: "#fff" }}
          theme="light"
        >
          <Menu
            mode="inline"
            selectedKeys={[String(activeMenu)]}
            items={menuItems}
          />
        </Sider>
        <Content style={{ padding: 24, minHeight: "calc(100vh - 64px)", backgroundColor: "#f0f2f5" }}>{children}</Content>
      </Layout>
    </Layout>
  );
}

export default LayoutAdmin;
