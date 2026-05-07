"use client";
import dynamic from "next/dynamic";
const Rewards = dynamic(() => import("../../../componets/rewards/Rewards"), { ssr: false });

export default function RewardsContent() {
  return <Rewards />;
}
