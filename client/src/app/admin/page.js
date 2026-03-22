"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";

export default function AdminPanel() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.get("/admin/users")
      .then(({ data }) => setUsers(data.users))
      .catch((err) => {
        if (err.response?.status === 403) setError("forbidden");
        else setError("failed");
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingScreen />;
  if (error === "forbidden") return <ForbiddenScreen />;
  if (error) return <ErrorScreen />;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6 font-mono">
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="text-xs text-zinc-500 uppercase tracking-widest mb-1">Admin Panel</div>
            <h1 className="text-2xl font-bold text-white">User Management</h1>
            <p className="text-zinc-500 text-sm mt-1">{users.length} total users</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => router.push("/logs")}
              className="px-4 py-2 rounded-lg border border-white/10 text-zinc-300 hover:text-white hover:border-white/30 text-sm transition-all"
            >
              📋 View Logs
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Total Users", value: users.length, color: "text-white" },
            { label: "Pro Users", value: users.filter(u => u.plan === "pro").length, color: "text-indigo-400" },
            { label: "Verified", value: users.filter(u => u.isVerified).length, color: "text-emerald-400" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
              <div className="text-zinc-500 text-xs mb-1">{stat.label}</div>
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50"
          />
        </div>

        {/* Users Table */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-[2fr_2fr_1fr_1fr_1fr_1fr] gap-4 px-5 py-3 text-xs text-zinc-500 uppercase tracking-widest border-b border-white/5">
            <span>Name</span>
            <span>Email</span>
            <span>Plan</span>
            <span>Verified</span>
            <span>Provider</span>
            <span>Joined</span>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 text-zinc-600 text-sm">No users found</div>
          ) : (
            filtered.map((user) => (
              <div
                key={user._id}
                className="grid grid-cols-[2fr_2fr_1fr_1fr_1fr_1fr] gap-4 px-5 py-3.5 border-b border-white/5 hover:bg-white/[0.02] transition-colors items-center"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ backgroundColor: user.avatarColor + "33", color: user.avatarColor }}
                  >
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm text-white truncate">{user.name}</span>
                </div>
                <span className="text-sm text-zinc-400 truncate">{user.email}</span>
                <span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    user.plan === "pro"
                      ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                      : "bg-white/5 text-zinc-400 border border-white/10"
                  }`}>
                    {user.plan}
                  </span>
                </span>
                <span>
                  <span className={`text-xs ${user.isVerified ? "text-emerald-400" : "text-red-400"}`}>
                    {user.isVerified ? "✓ Yes" : "✗ No"}
                  </span>
                </span>
                <span className="text-xs text-zinc-500">
                  {user.googleId ? "Google" : "Email"}
                </span>
                <span className="text-xs text-zinc-500">
                  {new Date(user.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="text-zinc-500 text-sm animate-pulse">Loading admin panel...</div>
    </div>
  );
}

function ForbiddenScreen() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center gap-3">
      <div className="text-4xl">🔒</div>
      <div className="text-white font-bold">Access Denied</div>
      <div className="text-zinc-500 text-sm">You are not authorized to view this page.</div>
    </div>
  );
}

function ErrorScreen() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center gap-3">
      <div className="text-4xl">⚠️</div>
      <div className="text-white font-bold">Something went wrong</div>
      <div className="text-zinc-500 text-sm">Failed to load admin data.</div>
    </div>
  );
}