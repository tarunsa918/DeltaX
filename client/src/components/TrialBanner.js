"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios";

export default function TrialBanner() {
  const [daysLeft, setDaysLeft] = useState(null);
  const [plan, setPlan]         = useState(null);
  const pathname                = usePathname();
  const router                  = useRouter();
  const { user, loading: authLoading } = useAuth();

  const hideOn = ["/", "/login", "/register"];

  useEffect(() => {
    // Wait for auth to be ready and user to be logged in
    if (authLoading || !user) return;
    if (hideOn.includes(pathname)) return;

    api.get("/subscription/status")
  .then(({ data }) => {
    setDaysLeft(data.daysLeft);
    setPlan(data.plan);
  })
  .catch((err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
  });
  }, [user, authLoading, pathname]);

  // Hide on auth pages
  if (hideOn.includes(pathname)) return null;

  // Don't show for pro users or if still loading
  if (plan === "pro" || daysLeft === null) return null;

  const isUrgent  = daysLeft <= 2;
  const isWarning = daysLeft <= 5;

  return (
    <div className={`w-full px-4 py-2 flex items-center justify-between text-xs font-mono shrink-0 ${
      isUrgent  ? "bg-red-500/10 border-b border-red-500/20 text-red-400" :
      isWarning ? "bg-amber-500/10 border-b border-amber-500/20 text-amber-400" :
                  "bg-indigo-500/10 border-b border-indigo-500/20 text-indigo-400"
    }`}>
      <div className="flex items-center gap-2">
        <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${
          isUrgent ? "bg-red-400" : isWarning ? "bg-amber-400" : "bg-indigo-400"
        }`} />
        {daysLeft === 0
          ? "Your free trial expires today!"
          : `Free trial — ${daysLeft} day${daysLeft === 1 ? "" : "s"} remaining`}
      </div>
      <button
        onClick={() => router.push("/pricing")}
        className={`px-3 py-1 rounded-md border text-[10px] font-semibold uppercase tracking-wider transition-colors ${
          isUrgent  ? "border-red-500/30 hover:bg-red-500/20" :
          isWarning ? "border-amber-500/30 hover:bg-amber-500/20" :
                      "border-indigo-500/30 hover:bg-indigo-500/20"
        }`}>
        Upgrade Now
      </button>
    </div>
  );
}