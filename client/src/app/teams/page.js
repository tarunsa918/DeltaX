"use client";
import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { Plus, Users, Trash2, Search, X, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:      #000000;
    --surface: #000000;
    --raised:  #111111;
    --border:  rgba(255,255,255,0.06);
    --border2: rgba(255,255,255,0.11);
    --t1:      #f0f0f0;
    --t2:      #888888;
    --t3:      #444444;
    --t4:      #252525;
    --t5:      #333333;
    --fn:      'Geist', sans-serif;
    --mo:      'Geist Mono', monospace;
  }

  .td {
    background: #000000 !important;
    color: #f0f0f0;
    font-family: 'Geist', sans-serif;
    -webkit-font-smoothing: antialiased;
    line-height: 1.5;
  }

  .td aside, .td nav,
  .td [class*="side"], .td [class*="Side"], .td [class*="Sidebar"] {
    background: #000000 !important;
    border-right: 1px solid rgba(255,255,255,0.06) !important;
  }

  .chip {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 11.5px; font-family: var(--fn);
    padding: 3px 10px; border-radius: 99px; font-weight: 500;
    letter-spacing: 0.01em; white-space: nowrap; flex-shrink: 0;
  }

  .trow { transition: background 0.15s; cursor: pointer; }
  .trow:hover { background: rgba(255,255,255,0.03) !important; }

  .del-btn { opacity: 0 !important; transition: opacity 0.15s !important; }
  .trow:hover .del-btn { opacity: 1 !important; }

  .si::placeholder { color: var(--t5); }
  .si:focus { outline: none; }
  .fsel:focus { outline: none; border-color: rgba(255,255,255,0.18) !important; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #1a1d26; border-radius: 4px; }

  @keyframes pl { 0%,100%{opacity:.06} 50%{opacity:.13} }
  .sk { background: rgba(255,255,255,0.06); animation: pl 2s infinite; }

  @keyframes fu { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }
  .f0{animation:fu .22s ease both}
  .f1{animation:fu .22s .05s ease both}

  @keyframes spin { to { transform: rotate(360deg); } }
  .spin { animation: spin 0.7s linear infinite; display: inline-block; }

  .modal-input {
    width: 100%;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px;
    padding: 9px 13px;
    color: var(--t1);
    font-size: 13px;
    outline: none;
    font-family: var(--fn);
    transition: border-color .15s;
  }
  .modal-input:focus { border-color: rgba(255,255,255,0.18); }
  .modal-input::placeholder { color: var(--t5); }
`;

const TEAM_ACCENTS = [
  "#7c8ff5", "#5ab8c4", "#a07cf8", "#4eb87a", "#f07878", "#e09660",
];

const AV_COLORS = [
  ["#7c8ff5","#a07cf8"], ["#5ab8c4","#4eb87a"],
  ["#f07878","#e09660"], ["#94a8e8","#7c8ff5"],
];

const avatarGrad = (id = "") => {
  const s = (id || "").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const [a, b] = AV_COLORS[s % AV_COLORS.length];
  return `linear-gradient(135deg,${a},${b})`;
};
const initials = (name = "") =>
  name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";

const Spinner = ({ size = 13 }) => (
  <span className="spin" style={{ width: size, height: size, border: "2px solid rgba(255,255,255,0.2)", borderTopColor: "#f0f2f8", borderRadius: "50%", display: "inline-block" }} />
);

const Avatar = ({ name, userId = "", size = 24 }) => (
  <div style={{
    width: size, height: size, borderRadius: "50%", flexShrink: 0,
    background: avatarGrad(userId),
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: size * 0.34, fontWeight: 700, color: "#fff",
    border: "2px solid var(--bg)",
  }}>
    {initials(name)}
  </div>
);

export default function TeamsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [teams,     setTeams]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form,      setForm]      = useState({ name: "", description: "" });
  const [creating,  setCreating]  = useState(false);
  const [search,    setSearch]    = useState("");

  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = GLOBAL_CSS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  const fetchTeams = async () => {
    try {
      const { data } = await api.get("/teams");
      setTeams(data);
    } catch { toast.error("Failed to load teams"); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchTeams(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post("/teams/create", form);
      toast.success("Team created!");
      setShowModal(false);
      setForm({ name: "", description: "" });
      fetchTeams();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create team");
    } finally { setCreating(false); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm("Delete this team?")) return;
    try {
      await api.delete(`/teams/${id}`);
      toast.success("Team deleted");
      setTeams(prev => prev.filter(t => t._id !== id));
    } catch { toast.error("Failed to delete"); }
  };

  const filtered = teams.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <ProtectedRoute>
      <div className="td" style={{ position: "fixed", inset: 0, display: "flex", overflow: "hidden", paddingTop: "60px" }}>
        <Sidebar />

        <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>

          {/* ── Sticky header ── */}
          <div className="f0" style={{
            flexShrink: 0,
            padding: "20px 28px 16px",
            borderBottom: "1px solid rgba(255,255,255,0.07)",
            background: "#000000",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
          }}>
            <div style={{ marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                <h1 style={{ fontSize: 18, fontWeight: 600, color: "var(--t1)", letterSpacing: "-0.025em", fontFamily: "var(--fn)" }}>Teams</h1>
                {!loading && (
                  <p style={{ fontSize: 12.5, color: "#8a90a8", fontFamily: "var(--fn)", fontWeight: 400 }}>
                    {filtered.length} team{filtered.length !== 1 ? "s" : ""}
                  </p>
                )}
                {loading && <span style={{ fontSize: 12.5, color: "#626880", fontFamily: "var(--fn)" }}>loading…</span>}
              </div>

              <button
                onClick={() => setShowModal(true)}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  background: "rgba(124,143,245,0.12)",
                  border: "1px solid rgba(124,143,245,0.22)",
                  borderRadius: 10, padding: "7px 14px",
                  color: "#a0b0f4", fontFamily: "var(--fn)",
                  fontSize: 12.5, fontWeight: 500, cursor: "pointer",
                  transition: "background .15s, border-color .15s",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(124,143,245,0.18)"; e.currentTarget.style.borderColor = "rgba(124,143,245,0.32)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "rgba(124,143,245,0.12)"; e.currentTarget.style.borderColor = "rgba(124,143,245,0.22)"; }}
              >
                <Plus size={13} strokeWidth={2.5} /> New Team
              </button>
            </div>

            {/* Search */}
            <div style={{
              display: "flex", alignItems: "center", gap: 8,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.09)",
              borderRadius: 10, padding: "7px 13px", width: 210,
              transition: "border-color .15s",
            }}
              onFocusCapture={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"}
              onBlurCapture={e  => e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)"}
            >
              <Search size={13} color="var(--t4)" style={{ flexShrink: 0 }} />
              <input
                className="si"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search teams…"
                style={{ background: "transparent", border: "none", color: "var(--t1)", fontSize: 12.5, fontFamily: "var(--fn)", width: "100%" }}
              />
              {search && (
                <button onClick={() => setSearch("")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--t4)", display: "flex", padding: 0 }}>
                  <X size={11} />
                </button>
              )}
            </div>
          </div>

          {/* ── Body ── */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px 32px" }}>

            {loading ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[1,2,3].map(i => (
                  <div key={i} className="sk" style={{ height: 72, borderRadius: 14, opacity: 0.25 + i * 0.1 }} />
                ))}
              </div>

            ) : filtered.length === 0 ? (
              <div style={{
                textAlign: "center", padding: "72px 0",
                border: "1px dashed rgba(255,255,255,0.08)",
                borderRadius: 16, background: "rgba(255,255,255,0.015)",
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 14px",
                }}>
                  <Users size={22} color="var(--t5)" />
                </div>
                <p style={{ fontFamily: "var(--fn)", fontSize: 13.5, color: "var(--t3)", fontWeight: 400 }}>
                  {search ? "No teams match your search." : "No teams yet."}
                </p>
                {!search && (
                  <button
                    onClick={() => setShowModal(true)}
                    style={{
                      marginTop: 14, display: "inline-flex", alignItems: "center", gap: 5,
                      fontSize: 12, padding: "7px 14px", borderRadius: 10,
                      background: "rgba(124,143,245,0.1)", border: "1px solid rgba(124,143,245,0.2)",
                      color: "#a0b0f4", cursor: "pointer", fontFamily: "var(--fn)",
                    }}>
                    <Plus size={11} /> Create one
                  </button>
                )}
              </div>

            ) : (
              /* ── Teams table ── */
              <div className="f1" style={{
                background: "var(--card)",
                border: "1px solid var(--b)",
                borderRadius: 16,
                overflow: "hidden",
              }}>
                {/* Column headers */}
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 180px 120px 100px 36px",
                  padding: "8px 20px", gap: 12,
                  borderBottom: "1px solid rgba(255,255,255,0.05)",
                  background: "rgba(255,255,255,0.015)",
                }} className="max-md:!hidden">
                  {[
                    { label: "Team",    center: false },
                    { label: "Members", center: true  },
                    { label: "Role",    center: true  },
                    { label: "Created", center: true  },
                    { label: "",        center: false },
                  ].map(({ label, center }, i) => (
                    <span key={i} style={{
                      fontSize: 10.5, color: "#626880", textTransform: "uppercase",
                      letterSpacing: "0.07em", fontFamily: "var(--fn)", fontWeight: 600,
                      textAlign: center ? "center" : "left",
                    }}>{label}</span>
                  ))}
                </div>

                {/* Rows */}
                <div style={{ padding: "4px 0" }}>
                  {filtered.map((team, idx) => {
                    const accent  = TEAM_ACCENTS[idx % TEAM_ACCENTS.length];
                    const members = team.members || [];
                    const isAdmin = members.some(m => m.role === "admin");
                    const visible = members.slice(0, 4);
                    const extra   = members.length - 4;
                    const createdAt = team.createdAt
                      ? new Date(team.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                      : "—";

                    return (
                      <div
                        key={team._id}
                        className="trow max-md:!flex max-md:!flex-col max-md:!items-stretch max-md:!gap-4 max-md:!p-5 max-md:!relative max-md:!border-b max-md:!border-[rgba(255,255,255,0.04)]"
                        onClick={() => router.push(`/teams/${team._id}`)}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 180px 120px 100px 36px",
                          alignItems: "center",
                          padding: "13px 20px",
                          gap: 12,
                          borderBottom: idx < filtered.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                          borderRadius: 8,
                          margin: "0 4px",
                        }}
                      >
                        {/* Team name + description */}
                        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }} className="max-md:!w-full max-md:!pr-8">
                          <div style={{
                            width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                            background: accent + "14",
                            border: `1px solid ${accent}28`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 14, fontWeight: 700, color: accent,
                          }}>
                            {team.name[0].toUpperCase()}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <p style={{
                              fontSize: 13.5, color: "#f0f2f8", fontFamily: "var(--fn)", fontWeight: 600,
                              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                              letterSpacing: "-0.01em",
                            }}  className="max-md:!text-[16px]">{team.name}</p>
                            {team.description && (
                              <p style={{
                                fontSize: 11.5, color: "#8a90a8", fontFamily: "var(--fn)", fontWeight: 400,
                                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: 1,
                              }}  className="max-md:!text-[13px] max-md:!mt-0.5">{team.description}</p>
                            )}
                          </div>
                        </div>

                        {/* Members — stacked avatars */}
                        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8 }} className="max-md:!justify-start">
                          <div style={{ display: "flex" }}>
                            {visible.map((m, i) => {
                              const name = m.user?.name || m.user?.email || "?";
                              return (
                                <div key={m.user?._id ?? i} title={name}
                                  style={{
                                    width: 24, height: 24, borderRadius: "50%",
                                    background: avatarGrad(m.user?._id ?? String(i)),
                                    border: "2px solid var(--card)",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: 7.5, fontWeight: 700, color: "#fff",
                                    marginLeft: i === 0 ? 0 : -8, flexShrink: 0,
                                    zIndex: visible.length - i, position: "relative",
                                  }}
                                  className="max-md:!w-7 max-md:!h-7 max-md:!text-[9px]"
                                >
                                  {initials(name)}
                                </div>
                              );
                            })}
                            {extra > 0 && (
                              <div style={{
                                width: 24, height: 24, borderRadius: "50%",
                                background: "rgba(255,255,255,0.05)", border: "2px solid var(--card)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: 7.5, fontWeight: 600, color: "var(--t4)", marginLeft: -8,
                                position: "relative", zIndex: 0,
                              }} className="max-md:!w-7 max-md:!h-7 max-md:!text-[9px]">+{extra}</div>
                            )}
                          </div>
                          <span style={{ fontSize: 12.5, color: "#9aa0b8", fontFamily: "var(--fn)", fontWeight: 500 }} className="max-md:!text-[14px] max-md:!ml-2">
                            {members.length} member{members.length !== 1 ? "s" : ""}
                          </span>
                        </div>

                        {/* Role */}
                        <div style={{ display: "flex", justifyContent: "center" }} className="max-md:!hidden">
                          {isAdmin ? (
                            <span className="chip" style={{ color: "#5cc8b8", background: "rgba(92,200,184,0.09)", border: "1px solid rgba(92,200,184,0.2)" }}>
                              Admin
                            </span>
                          ) : (
                            <span className="chip" style={{ color: "#9aa0b8", background: "rgba(154,160,184,0.07)", border: "1px solid rgba(154,160,184,0.15)" }}>
                              Member
                            </span>
                          )}
                        </div>
                        
                        {/* Mobile-Only Role (Actual specific user check) */}
                        {(() => {
                           const myMb = members.find(m => (m.user?._id || m.user) === user?._id);
                           const amIAdmin = myMb?.role === "admin";
                           return (
                             <div className="hidden max-md:!flex max-md:!justify-start max-md:!mt-[-4px]">
                               {amIAdmin ? (
                                  <span className="chip max-md:!text-[12px] max-md:!py-1 max-md:!px-3" style={{ color: "#5cc8b8", background: "rgba(92,200,184,0.09)", border: "1px solid rgba(92,200,184,0.2)" }}>
                                    Admin
                                  </span>
                                ) : (
                                  <span className="chip max-md:!text-[12px] max-md:!py-1 max-md:!px-3" style={{ color: "#9aa0b8", background: "rgba(154,160,184,0.07)", border: "1px solid rgba(154,160,184,0.15)" }}>
                                    Member
                                  </span>
                                )}
                             </div>
                           );
                        })()}

                        {/* Created */}
                        <div style={{ display: "flex", justifyContent: "center" }} className="max-md:hidden">
                          <span style={{ fontSize: 12.5, color: "#8a90a8", fontFamily: "var(--fn)", fontWeight: 400 }}>{createdAt}</span>
                        </div>

                        {/* Actions */}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6 }} className="max-md:!absolute max-md:!top-5 max-md:!right-4">
                          <button
                            className="del-btn max-md:!opacity-100 max-md:!p-2 max-md:!bg-[rgba(255,255,255,0.04)]"
                            onClick={e => handleDelete(team._id, e)}
                            style={{
                              width: 26, height: 26, borderRadius: 7,
                              border: "1px solid rgba(255,255,255,0.07)",
                              background: "transparent", color: "var(--t5)", cursor: "pointer",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              transition: "color .15s, border-color .15s, background .15s",
                            }}
                            onMouseEnter={e => { e.currentTarget.style.color = "#f07878"; e.currentTarget.style.borderColor = "rgba(240,120,120,0.25)"; e.currentTarget.style.background = "rgba(240,120,120,0.07)"; }}
                            onMouseLeave={e => { e.currentTarget.style.color = "var(--t5)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.background = "transparent"; }}
                          >
                            <Trash2 size={12} className="max-md:!w-4 max-md:!h-4" />
                          </button>
                          <ChevronRight size={12} color="var(--t5)" className="max-md:hidden" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ── Create Modal ── */}
      {showModal && (
        <div
          onClick={e => e.target === e.currentTarget && setShowModal(false)}
          style={{
            position: "fixed", inset: 0,
            background: "rgba(0,0,0,0.65)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 50, padding: 16,
          }}
        >
          <div style={{
            background: "var(--card)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 16,
            padding: "24px",
            width: "100%", maxWidth: 400,
            boxShadow: "0 32px 80px rgba(0,0,0,0.7)",
          }}>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 9,
                  background: "rgba(124,143,245,0.12)",
                  border: "1px solid rgba(124,143,245,0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Users size={14} color="#a0b0f4" />
                </div>
                <span style={{ fontFamily: "var(--fn)", fontSize: 15, fontWeight: 600, color: "var(--t1)", letterSpacing: "-0.02em" }}>New Team</span>
              </div>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 8, cursor: "pointer", color: "var(--t4)",
                  display: "flex", padding: 6,
                  transition: "color .15s, background .15s",
                }}
                onMouseEnter={e => { e.currentTarget.style.color = "var(--t2)"; e.currentTarget.style.background = "rgba(255,255,255,0.07)"; }}
                onMouseLeave={e => { e.currentTarget.style.color = "var(--t4)"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
              >
                <X size={13} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              {/* Name */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 11, color: "var(--t4)", fontFamily: "var(--fn)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 7 }}>
                  Team Name
                </label>
                <input
                  required
                  className="modal-input"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Frontend Team"
                />
              </div>

              {/* Description */}
              <div style={{ marginBottom: 22 }}>
                <label style={{ display: "block", fontSize: 11, color: "var(--t4)", fontFamily: "var(--fn)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 7 }}>
                  Description <span style={{ color: "var(--t5)", textTransform: "none", letterSpacing: 0 }}>(optional)</span>
                </label>
                <textarea
                  rows={3}
                  className="modal-input"
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="What does this team work on?"
                  style={{ resize: "none" }}
                />
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    flex: 1, padding: "9px", borderRadius: 10,
                    background: "transparent",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "var(--t3)", fontSize: 13, fontFamily: "var(--fn)",
                    cursor: "pointer", transition: "border-color .15s, color .15s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)"; e.currentTarget.style.color = "var(--t2)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "var(--t3)"; }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  style={{
                    flex: 1, padding: "9px", borderRadius: 10,
                    background: "rgba(124,143,245,0.14)",
                    border: "1px solid rgba(124,143,245,0.25)",
                    color: "#c0ccf8", fontSize: 13, fontFamily: "var(--fn)", fontWeight: 500,
                    cursor: creating ? "not-allowed" : "pointer",
                    opacity: creating ? 0.6 : 1,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                    transition: "background .15s, border-color .15s",
                  }}
                  onMouseEnter={e => { if (!creating) { e.currentTarget.style.background = "rgba(124,143,245,0.2)"; e.currentTarget.style.borderColor = "rgba(124,143,245,0.35)"; }}}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(124,143,245,0.14)"; e.currentTarget.style.borderColor = "rgba(124,143,245,0.25)"; }}
                >
                  {creating ? <><Spinner size={12} /> Creating…</> : "Create Team"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
}