"use client";
import dynamic from "next/dynamic";

const Auth = dynamic(() => import("../../../componets/auth/Auth"), { ssr: false });

export default function LoginPageContent() {
  return <Auth />;
}
