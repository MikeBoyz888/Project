"use client";
import dynamic from "next/dynamic";
const AdminLogin = dynamic(() => import("../../../componets/adminlogin/AdminLogin"), { ssr: false });

export default function AdminLoginAltPage() {
  return <AdminLogin />;
}
