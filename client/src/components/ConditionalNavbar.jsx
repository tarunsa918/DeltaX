"use client";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function ConditionalNavbar() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  if(pathname==="/login") return null;
  if(pathname==='/register') return null;
  return <Navbar />;
}