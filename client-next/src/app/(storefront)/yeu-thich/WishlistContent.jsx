"use client";
import dynamic from "next/dynamic";
const WishlistPage = dynamic(() => import("../../../componets/wishlist/WishlistPage"), { ssr: false });

export default function WishlistContent() {
  return <WishlistPage />;
}
