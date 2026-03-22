"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios";
import { Check, Zap, Shield, Users, Github, Headphones } from "lucide-react";

export default function PricingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authLoading || !user) return;
    api.get("/subscription/status")
      .then(({ data }) => setStatus(data))
      .catch(() => {});
  }, [user, authLoading]);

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
          router.push("/dashboard");
          window.location.reload();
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

  const features = [
    { icon: <Zap size={16} />,        text: "Unlimited projects & issues" },
    { icon: <Github size={16} />,     text: "GitHub integration"          },
    { icon: <Users size={16} />,      text: "Team collaboration"          },
    { icon: <Shield size={16} />,     text: "Priority support"            },
    { icon: <Headphones size={16} />, text: "Access to all features"      },
  ];

  const isPro = status?.plan === "pro";

  return (
    <div style={{
      minHeight: "100vh", background: "#000",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "40px 20px", fontFamily: "inherit",
    }}>
      <div style={{ width: "100%", maxWidth: 420, display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Header */}
        <div style={{ textAlign: "center" }}>
          <h1 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.03em" }}>
            Simple pricing
          </h1>
          <p style={{ margin: 0, fontSize: 15, color: "#64748b" }}>
            One plan, everything included.
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: "#0c0e15",
          border: "1px solid rgba(99,102,241,0.3)",
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 0 60px rgba(99,102,241,0.1)",
        }}>

          {/* Top band */}
          <div style={{
            background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))",
            borderBottom: "1px solid rgba(99,102,241,0.2)",
            padding: "28px 28px 24px",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#818cf8", background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.25)", padding: "4px 12px", borderRadius: 20 }}>
                PRO
              </span>
              {!isPro && status?.daysLeft !== null && status?.daysLeft !== undefined && (
                <span style={{ fontSize: 12, color: "#64748b" }}>
                  {status.daysLeft === 0 ? "Trial expired" : `${status.daysLeft}d left on trial`}
                </span>
              )}
              {isPro && (
                <span style={{ fontSize: 12, color: "#4ade80", background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.2)", padding: "3px 10px", borderRadius: 20 }}>
                  ✓ Active
                </span>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <span style={{ fontSize: 42, fontWeight: 800, color: "#f1f5f9", letterSpacing: "-0.04em" }}>₹49</span>
              <span style={{ fontSize: 14, color: "#64748b" }}>/month</span>
            </div>
            <p style={{ margin: "8px 0 0", fontSize: 13, color: "#475569" }}>
              Billed monthly. Cancel anytime.
            </p>
          </div>

          {/* Features */}
          <div style={{ padding: "24px 28px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 28 }}>
              {features.map((f, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                    background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)",
                    display: "flex", alignItems: "center", justifyContent: "center", color: "#818cf8",
                  }}>
                    {f.icon}
                  </div>
                  <span style={{ fontSize: 14, color: "#cbd5e1" }}>{f.text}</span>
                  <Check size={14} color="#4ade80" style={{ marginLeft: "auto", flexShrink: 0 }} />
                </div>
              ))}
            </div>

            {/* CTA */}
            {isPro ? (
              <div style={{
                width: "100%", padding: "14px", borderRadius: 12, textAlign: "center",
                background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.2)",
                color: "#4ade80", fontSize: 14, fontWeight: 600,
              }}>
                ✓ You're on Pro
              </div>
            ) : (
              <button
                onClick={handleUpgrade}
                disabled={loading}
                style={{
                  width: "100%", padding: "14px", borderRadius: 12, border: "none",
                  background: loading ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  color: "#fff", fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                  boxShadow: "0 4px 24px rgba(99,102,241,0.3)", transition: "opacity .2s",
                  letterSpacing: "-0.01em",
                }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = "0.9"; }}
                onMouseLeave={e => e.currentTarget.style.opacity = "1"}
              >
                {loading ? "Opening payment…" : "Upgrade to Pro — ₹49/mo"}
              </button>
            )}
          </div>
        </div>

        {/* Back link */}
        <button
          onClick={() => router.back()}
          style={{ background: "none", border: "none", color: "#475569", fontSize: 13, cursor: "pointer", textAlign: "center" }}
          onMouseEnter={e => e.currentTarget.style.color = "#94a3b8"}
          onMouseLeave={e => e.currentTarget.style.color = "#475569"}
        >
          ← Go back
        </button>

      </div>
    </div>
  );
}