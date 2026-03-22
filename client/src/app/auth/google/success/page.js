"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export const dynamic = "force-dynamic"; // 🔥 important

export default function GoogleSuccessPage() {
  return (
    <Suspense fallback={<LoadingUI />}>
      <GoogleSuccessHandler />
    </Suspense>
  );
}

function GoogleSuccessHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginWithToken } = useAuth();

  useEffect(() => {
    const token = searchParams.get("token");

    if (token) {
      loginWithToken(token);
      router.push("/dashboard");
    } else {
      router.push("/login?error=google_failed");
    }
  }, [searchParams, router, loginWithToken]);

  return <LoadingUI />;
}

function LoadingUI() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400 text-sm">
          Signing you in with Google...
        </p>
      </div>
    </div>
  );
}