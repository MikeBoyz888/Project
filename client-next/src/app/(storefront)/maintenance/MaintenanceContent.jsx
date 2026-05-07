"use client";
export default function MaintenanceContent({ message }) {
  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
      flexDirection: "column",
      textAlign: "center",
      padding: "20px"
    }}>
      <h1 style={{ fontSize: "2rem", marginBottom: "1rem" }}>🔧 Bảo trì hệ thống</h1>
      <p style={{ fontSize: "1.2rem", color: "#666" }}>
        {message || "Hệ thống đang được bảo trì. Vui lòng quay lại sau."}
      </p>
    </div>
  );
}
