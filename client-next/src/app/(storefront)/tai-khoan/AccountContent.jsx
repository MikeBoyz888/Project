"use client";
import dynamic from "next/dynamic";
const Pertional = dynamic(() => import("../../../componets/pertional/Pertional"), { ssr: false });

export default function AccountContent() {
  return <Pertional />;
}
