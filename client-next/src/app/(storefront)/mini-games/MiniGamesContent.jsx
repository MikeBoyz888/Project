"use client";
import dynamic from "next/dynamic";
const MiniGames = dynamic(() => import("../../../componets/MiniGames/MiniGames"), { ssr: false });

export default function MiniGamesContent() {
  return <MiniGames />;
}
