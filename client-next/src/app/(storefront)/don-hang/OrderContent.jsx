"use client";
import dynamic from "next/dynamic";
const Order = dynamic(() => import("../../../componets/order/Order"), { ssr: false });

export default function OrderContent() {
  return <Order />;
}
