"use client";
import dynamic from "next/dynamic";
const AdminPage = dynamic(() => import("../../../componets/adminpage/AdminPage"), { ssr: false });

export default function AdminDashboard() {
  return <AdminPage />;
}
