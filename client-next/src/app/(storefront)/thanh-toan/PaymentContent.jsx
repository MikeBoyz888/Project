"use client";
import dynamic from "next/dynamic";
const Payment = dynamic(() => import("../../../componets/payment/Payment"), { ssr: false });

export default function PaymentContent() {
  return <Payment />;
}
