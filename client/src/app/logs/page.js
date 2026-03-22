"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";

const LEVEL_COLORS = {
  info: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  warn: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
  error: "text-red-400 bg-red-500/10 border-red-500/20",
  debug: "text-zinc-400 bg-white/5 border-white/10",
};

export default function LogsPage() {
  const router = useRouter();
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [levelFilter, setLevelFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(false);
  const [expandedLog, setExpandedLog] = useState(null);
  const LIMIT = 50;

  const fetchLogs = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: LIMIT });
    if (levelFilter) params.append("level", levelFilter);
    if (actionFilter) params.append("action", actionFilter);

    api.get(`/admin/logs?${params}`)
      .then(({ data }) => {
        setLogs(data.logs);
        setTotal(data.total);
      })
      .catch((err) => {
        if (err.response?.status === 403) setError("forbidden");
        else setError("failed");
      })
      .finally(() => setLoading(false));
  }, [page, levelFilter, actionFilter]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const handleDeleteAll = async () => {
    if (!confirm("Delete ALL logs? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await api.delete("/admin/logs");
      setLogs([]);
      setTotal(0);
    } catch (e) {
      alert("Failed to delete logs");
    } finally {
      setDeleting(false);
    }
  };

  if (error === "forbidden") return <ForbiddenScreen />;
  if (error) return <ErrorScreen />;

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6 font-mono">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="text-xs text-zinc-500 uppercase tracking-widest mb-1">Admin Panel</div>
            <h1 className="text-2xl font-bold text-white">Activity Logs</h1>
            <p className="text-zinc-500 text-sm mt-1">{total} total entries</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => router.push("/admin")}
              className="px-4 py-2 rounded-lg border border-white/10 text-zinc-300 hover:text-white hover:border-white/30 text-sm transition-all"
            >
              👥 Users
            </button>
            <button
              onClick={handleDeleteAll}
              disabled={deleting}
              className="px-4 py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-sm transition-all disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "🗑 Clear All Logs"}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {["info", "warn", "error", "debug"].map((lvl) => (
            <button
              key={lvl}
              onClick={() => { setLevelFilter(levelFilter === lvl ? "" : lvl); setPage(1); }}
              className={`p-4 rounded-xl border text-left transition-all ${
                levelFilter === lvl
                  ? LEVEL_COLORS[lvl] + " border-opacity-50"
                  : "bg-white/[0.02] border-white/10 hover:border-white/20"
              }`}
            >
              <div className="text-xs text-zinc-500 uppercase mb-1">{lvl}</div>
              <div className="text-xl font-bold">
                {logs.filter(l => l.level === lvl).length}
              </div>
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-4">
          <input
            type="text"
            placeholder="Filter by action (e.g. LOGIN, PAGE_VISIT)"
            value={actionFilter}
            onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
            className="flex-1 bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50"
          />
          <button
            onClick={() => { setLevelFilter(""); setActionFilter(""); setPage(1); }}
            className="px-4 py-2 rounded-xl border border-white/10 text-zinc-400 hover:text-white text-sm transition-all"
          >
            Reset
          </button>
        </div>

        {/* Logs Table */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-[1fr_1.5fr_1.5fr_1fr_1fr_1fr] gap-4 px-5 py-3 text-xs text-zinc-500 uppercase tracking-widest border-b border-white/5">
            <span>Level</span>
            <span>User</span>
            <span>Action / Path</span>
            <span>IP Address</span>
            <span>Device</span>
            <span>Time</span>
          </div>

          {loading ? (
            <div className="text-center py-16 text-zinc-600 text-sm animate-pulse">Loading logs...</div>
          ) : logs.length === 0 ? (
            <div className="text-center py-16 text-zinc-600 text-sm">No logs found</div>
          ) : (
            logs.map((log) => (
              <div key={log._id}>
                <div
                  onClick={() => setExpandedLog(expandedLog === log._id ? null : log._id)}
                  className="grid grid-cols-[1fr_1.5fr_1.5fr_1fr_1fr_1fr] gap-4 px-5 py-3.5 border-b border-white/5 hover:bg-white/[0.02] transition-colors items-center cursor-pointer"
                >
                  <span>
                    <span className={`text-xs px-2 py-1 rounded-full border font-medium ${LEVEL_COLORS[log.level]}`}>
                      {log.level}
                    </span>
                  </span>
                  <div>
                    <div className="text-sm text-white truncate">{log.userName || "Guest"}</div>
                    <div className="text-xs text-zinc-500 truncate">{log.userEmail || "—"}</div>
                  </div>
                  <div>
                    <div className="text-sm text-white">{log.action}</div>
                    <div className="text-xs text-zinc-500 truncate">{log.path || "—"}</div>
                  </div>
                  <span className="text-sm text-zinc-400 font-mono">{log.ip || "—"}</span>
                  <span className="text-xs text-zinc-500 truncate">
                    {log.userAgent
                      ? log.userAgent.includes("Mobile") ? "📱 Mobile" : "🖥 Desktop"
                      : "—"}
                  </span>
                  <span className="text-xs text-zinc-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>

                {/* Expanded metadata */}
                {expandedLog === log._id && (
                  <div className="px-5 py-4 bg-white/[0.01] border-b border-white/5">
                    <div className="text-xs text-zinc-500 mb-2 uppercase tracking-widest">Full Details</div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-zinc-600">User Agent: </span>
                        <span className="text-zinc-300">{log.userAgent || "—"}</span>
                      </div>
                      <div>
                        <span className="text-zinc-600">User ID: </span>
                        <span className="text-zinc-300 font-mono text-xs">{log.userId || "—"}</span>
                      </div>
                      {log.metadata && Object.keys(log.metadata).length > 0 && (
                        <div className="col-span-2">
                          <span className="text-zinc-600">Metadata: </span>
                          <pre className="text-zinc-300 text-xs mt-1 bg-black/30 p-2 rounded-lg overflow-auto">
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <span className="text-xs text-zinc-500">
              Page {page} of {totalPages} · {total} total logs
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-white/10 text-zinc-400 hover:text-white text-sm disabled:opacity-30 transition-all"
              >
                ← Prev
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 rounded-lg border border-white/10 text-zinc-400 hover:text-white text-sm disabled:opacity-30 transition-all"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ForbiddenScreen() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center gap-3">
      <div className="text-4xl">🔒</div>
      <div className="text-white font-bold">Access Denied</div>
      <div className="text-zinc-500 text-sm">Admins only.</div>
    </div>
  );
}

function ErrorScreen() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center gap-3">
      <div className="text-4xl">⚠️</div>
      <div className="text-white font-bold">Something went wrong</div>
      <div className="text-zinc-500 text-sm">Failed to load logs.</div>
    </div>
  );
}