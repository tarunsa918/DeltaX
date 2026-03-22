"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios";

const FEATURES = [
  "Unlimited projects & issues",
  "GitHub integration",
  "Team collaboration",
  "Priority support",
];

export default function PaywallModal() {
  const { user, loading: authLoading } = useAuth();
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(true);

  const hideOn = ["/", "/login", "/register"];

  useEffect(() => {
    const handler = () => { setShow(true); setShowModal(true); };
    window.addEventListener("open-paywall", handler);
    return () => window.removeEventListener("open-paywall", handler);
  }, []);

  useEffect(() => {
    if (authLoading || !user) return;
    if (hideOn.includes(pathname)) return;
    api.get("/subscription/status")
      .then(({ data }) => {
        if (data.trialExpired && data.plan !== "pro") { setShow(true); setShowModal(true); }
      })
      .catch(() => {});
  }, [user, authLoading, pathname]);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const { data: order } = await api.post("/subscription/create-order");
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        order_id: order.id,
        name: "DeltaX Pro",
        description: "Unlimited access to DeltaX",
        handler: async (response) => {
          await api.post("/subscription/verify", response);
          setShow(false);
          setTimeout(() => window.location.reload(), 1000);
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (hideOn.includes(pathname)) return null;
  if (!show || !showModal) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 99999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        fontFamily: "'Geist', 'Inter', sans-serif",
      }}
    >
      {/* Backdrop */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0,0,0,0.75)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
        onClick={() => setShowModal(false)}
      />

      {/* Modal */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 420,
          borderRadius: 16,
          overflow: "hidden",
          background: "#0c0c0c",
          border: "1px solid rgba(255,255,255,0.07)",
          boxShadow: "0 24px 80px rgba(0,0,0,0.9), 0 0 0 1px rgba(255,255,255,0.03)",
        }}
      >
        {/* Top accent line */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 1,
            background: "linear-gradient(90deg, transparent 0%, rgba(99,102,241,0.7) 50%, transparent 100%)",
          }}
        />

        {/* Close */}
        <button
          onClick={() => setShowModal(false)}
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            zIndex: 10,
            width: 28,
            height: 28,
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.06)",
            color: "#555",
            cursor: "pointer",
            transition: "all 0.15s",
          }}
          onMouseEnter={e => { e.currentTarget.style.color = "#aaa"; e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = "#555"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
        >
          <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
            <path d="M1 1L8 8M8 1L1 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
        </button>

        <div style={{ padding: 24 }}>
          {/* Header */}
          <div style={{ marginBottom: 20 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                marginBottom: 16,
                padding: "4px 10px",
                borderRadius: 999,
                background: "rgba(99,102,241,0.08)",
                border: "1px solid rgba(99,102,241,0.18)",
              }}
            >
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#818cf8", boxShadow: "0 0 6px rgba(129,140,248,0.8)" }} />
              <span style={{ fontSize: "10.5px", color: "#a5b4fc", fontWeight: 600, letterSpacing: "0.05em" }}>
                TRIAL ENDING
              </span>
            </div>

            <h2
              style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.25, color: "#fff", marginBottom: 6 }}
            >
              Upgrade to DeltaX Pro
            </h2>
            <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.55, margin: 0 }}>
              Keep shipping without interruptions.
            </p>
          </div>

          {/* Features */}
          <div
            style={{
              borderRadius: 12,
              padding: 14,
              marginBottom: 20,
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            {FEATURES.map((f) => (
              <div key={f} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0" }}>
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 4,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    background: "rgba(99,102,241,0.12)",
                    border: "1px solid rgba(99,102,241,0.2)",
                  }}
                >
                  <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                    <path d="M1 3L3 5L7 1" stroke="#818cf8" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <span style={{ fontSize: 13, color: "#d1d5db" }}>{f}</span>
              </div>
            ))}
          </div>

          {/* Price */}
          <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 16 }}>
            <span style={{ fontSize: 30, fontWeight: 800, color: "#f9fafb", letterSpacing: "-0.04em" }}>₹49</span>
            <span style={{ fontSize: 13, color: "#6b7280" }}>/month</span>
            <span
              style={{
                marginLeft: "auto",
                padding: "2px 8px",
                borderRadius: 999,
                background: "rgba(34,197,94,0.08)",
                border: "1px solid rgba(34,197,94,0.15)",
                color: "#4ade80",
                fontSize: "10.5px",
                fontWeight: 500,
              }}
            >
              Cancel anytime
            </span>
          </div>

          {/* CTA */}
          <button
            onClick={handleUpgrade}
            disabled={loading}
            style={{
              width: "100%",
              padding: "10px 0",
              borderRadius: 12,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              background: loading ? "rgba(99,102,241,0.5)" : "#6366f1",
              color: "white",
              fontSize: 14,
              letterSpacing: "-0.01em",
              border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              boxShadow: loading ? "none" : "0 0 24px rgba(99,102,241,0.35)",
              transition: "all 0.15s",
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.background = "#4f46e5"; }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.background = "#6366f1"; }}
          >
            {loading ? (
              <>
                <svg style={{ animation: "spin 1s linear infinite" }} width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="5" stroke="rgba(255,255,255,0.25)" strokeWidth="2"/>
                  <path d="M7 2A5 5 0 0112 7" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Processing...
              </>
            ) : (
              <>Upgrade to Pro → ₹49/mo</>
            )}
          </button>

          <p style={{ textAlign: "center", marginTop: 12, fontSize: 11, color: "#374151" }}>
            Secured by Razorpay
          </p>
        </div>
      </div>

      {/* Spin keyframe */}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}