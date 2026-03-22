"use client";
import { use, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import { Mail, UserMinus, ArrowLeft, Users, UserPlus, Search, X, Shield, User, Check } from "lucide-react";
import { useRouter } from "next/navigation";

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
    --t2:      #b0b0b0;
    --t3:      #6b6b6b;
    --t4:      #252525;
    --t5:      #3a3f52;
    --fn:      'Geist', sans-serif;
    --mo:      'Geist Mono', monospace;
  }

  .td {
    background: var(--bg) !important;
    color: var(--t1);
    font-family: var(--fn);
    -webkit-font-smoothing: antialiased;
    line-height: 1.5;
  }

  .td aside, .td nav,
  .td [class*="side"], .td [class*="Side"], .td [class*="Sidebar"] {
    background: var(--bg) !important;
    border-right: 1px solid rgba(255,255,255,0.06) !important;
  }

  .chip {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 11.5px; font-family: var(--fn);
    padding: 3px 10px; border-radius: 99px; font-weight: 500;
    letter-spacing: 0.01em; white-space: nowrap; flex-shrink: 0;
  }

  .mrow {
    transition: background 0.15s;
  }
  .mrow:hover { background: rgba(255,255,255,0.025) !important; }

  .urow {
    cursor: pointer;
    transition: background 0.15s;
    border-radius: 8px;
  }
  .urow:hover { background: rgba(255,255,255,0.04) !important; }

  .si::placeholder { color: var(--t5); }
  .si:focus { outline: none; }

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
`;

const TEAM_ACCENTS = [
  "#7c8ff5","#5ab8c4","#a07cf8","#4eb87a","#f07878","#e09660",
];

const AV_COLORS = [
  ["#7c8ff5","#a07cf8"], ["#5ab8c4","#4eb87a"],
  ["#f07878","#e09660"], ["#94a8e8","#7c8ff5"],
  ["#5cc8b8","#5ab8c4"], ["#e8a84b","#f07878"],
];

const avatarGrad = (id = "") => {
  const s = (id || "").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const [a, b] = AV_COLORS[s % AV_COLORS.length];
  return `linear-gradient(135deg,${a},${b})`;
};
const initials = (name = "") =>
  name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";

const Spinner = ({ size = 13 }) => (
  <span className="spin" style={{ width: size, height: size, border: "2px solid rgba(255,255,255,0.15)", borderTopColor: "#e0e0e0", borderRadius: "50%", display: "inline-block" }} />
);

export default function TeamDetailPage({ params }) {
  const { id }   = use(params);
  const { user } = useAuth();
  const router   = useRouter();

  const [team,        setTeam]        = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [sending,     setSending]     = useState(false);

  // Add member modal state
  const [showAddModal,  setShowAddModal]  = useState(false);
  const [allUsers,      setAllUsers]      = useState([]);
  const [userSearch,    setUserSearch]    = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [addingMembers, setAddingMembers] = useState(false);
  const [loadingUsers,  setLoadingUsers]  = useState(false);

  // inject CSS
  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = GLOBAL_CSS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  const fetchTeam = async () => {
    try {
      const { data } = await api.get(`/teams/${id}`);
      setTeam(data);
    } catch { toast.error("Failed to load team"); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (id) fetchTeam(); }, [id]);

  const isAdmin = team?.members?.some(
    m => m.user?._id?.toString() === user?._id?.toString() && m.role === "admin"
  );

  const existingMemberIds = new Set(
    (team?.members || []).map(m => m.user?._id?.toString()).filter(Boolean)
  );

  // fetch all users when modal opens
  const openAddModal = async () => {
    setShowAddModal(true);
    setUserSearch("");
    setSelectedUsers([]);
    setLoadingUsers(true);
    try {
      const { data } = await api.get("/users");
      setAllUsers(data);
    } catch { toast.error("Failed to load users"); }
    finally { setLoadingUsers(false); }
  };

  const toggleUser = (uid) => {
    setSelectedUsers(prev =>
      prev.includes(uid) ? prev.filter(id => id !== uid) : [...prev, uid]
    );
  };

  const handleAddMembers = async () => {
    if (!selectedUsers.length) return;
    setAddingMembers(true);
    try {
      await Promise.all(
        selectedUsers.map(uid =>
          api.post(`/teams/${id}/members`, { userId: uid })
        )
      );
      toast.success(`Added ${selectedUsers.length} member${selectedUsers.length > 1 ? "s" : ""}`);
      setShowAddModal(false);
      setSelectedUsers([]);
      fetchTeam();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add members");
    } finally { setAddingMembers(false); }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post(`/invite/teams/${id}/invite-email`, { email: inviteEmail });
      toast.success(`Invite sent to ${inviteEmail}`);
      setInviteEmail("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send invite");
    } finally { setSending(false); }
  };

  const handleRemove = async (userId) => {
    if (!confirm("Remove this member?")) return;
    try {
      await api.delete(`/teams/${id}/members/${userId}`);
      toast.success("Member removed");
      fetchTeam();
    } catch { toast.error("Failed to remove member"); }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await api.put(`/teams/${id}/members/${userId}/role`, { role });
      toast.success("Role updated");
      fetchTeam();
    } catch { toast.error("Failed to update role"); }
  };

  const filteredUsers = allUsers.filter(u => {
    if (existingMemberIds.has(u._id?.toString())) return false;
    const q = userSearch.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  });

  // ── Loading skeleton ──────────────────────────────────
  if (loading) return (
    <ProtectedRoute>
      <div className="td" style={{ position: "fixed", inset: 0, display: "flex", overflow: "hidden", paddingTop: "60px" }}>
        <Sidebar />
        <main style={{ flex: 1, padding: "24px 32px", overflowY: "auto" }} className="max-md:!pb-[60px]">
          <div className="sk" style={{ height: 14, width: 120, borderRadius: 8, marginBottom: 24 }} />
          <div className="sk" style={{ height: 96, borderRadius: 16, marginBottom: 16 }} />
          <div className="sk" style={{ height: 200, borderRadius: 16 }} />
        </main>
      </div>
    </ProtectedRoute>
  );

  const members = team?.members?.filter(m => m.user) || [];
  const admins  = members.filter(m => m.role === "admin");
  const teamAccent = TEAM_ACCENTS[
    (team?.name || "").split("").reduce((a, c) => a + c.charCodeAt(0), 0) % TEAM_ACCENTS.length
  ];

  return (
    <ProtectedRoute>
      <div className="td" style={{ position: "fixed", inset: 0, display: "flex", overflow: "hidden", paddingTop: "60px" }}>
        <Sidebar />

        <main style={{ flex: 1, minWidth: 0, overflowY: "auto", padding: "24px 32px" }} className="max-md:!pb-[60px]">
          <div style={{ maxWidth: 900, margin: "0 auto" }}>

            {/* ── Back ── */}
            <button
              onClick={() => router.push("/teams")}
              className="f0"
              style={{
                display: "inline-flex", alignItems: "center", gap: 7,
                background: "none", border: "none",
                color: "var(--t4)", fontSize: 13,
                cursor: "pointer", padding: "0 0 20px",
                transition: "color .15s", fontFamily: "var(--fn)",
              }}
              onMouseEnter={e => e.currentTarget.style.color = "var(--t2)"}
              onMouseLeave={e => e.currentTarget.style.color = "var(--t4)"}
            >
              <ArrowLeft size={14} /> Back to Teams
            </button>

            {/* ── Team Header card ── */}
            <div className="f0" style={{
              background: "#000000", border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 16, padding: "22px 26px",
              marginBottom: 14,
              display: "flex", alignItems: "center", gap: 18,
            }}>
              {/* accent bar + initial */}
              <div style={{ position: "relative", flexShrink: 0 }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 13,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 22, fontWeight: 700, color: "#f0f0f0",
                }}>
                  {team?.name?.[0]?.toUpperCase()}
                </div>
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <h1 style={{ fontSize: 17, fontWeight: 600, color: "#f0f2f8", letterSpacing: "-0.02em", fontFamily: "var(--fn)", marginBottom: 3 }}>
                  {team?.name}
                </h1>
                <p style={{ fontSize: 13, color: "#8a90a8", fontFamily: "var(--fn)", fontWeight: 400 }}>
                  {team?.description || "No description provided"}
                </p>
              </div>

              {/* Stats */}
              <div style={{ display: "flex", gap: 24, flexShrink: 0 }}>
                <div style={{ textAlign: "center" }}>
                  <p style={{ fontSize: 22, fontWeight: 600, color: "#f0f2f8", fontFamily: "var(--fn)", letterSpacing: "-0.02em" }}>{members.length}</p>
                  <p style={{ fontSize: 11.5, color: "var(--t4)", fontFamily: "var(--fn)", marginTop: 2 }}>Members</p>
                </div>
                <div style={{ width: 1, background: "rgba(255,255,255,0.06)" }} />
                <div style={{ textAlign: "center" }}>
                  <p style={{ fontSize: 22, fontWeight: 600, color: "#e0e0e0", fontFamily: "var(--fn)", letterSpacing: "-0.02em" }}>{admins.length}</p>
                  <p style={{ fontSize: 11.5, color: "var(--t4)", fontFamily: "var(--fn)", marginTop: 2 }}>Admins</p>
                </div>
              </div>
            </div>

            {/* ── Invite by email (admin only) ── */}
            {isAdmin && (
              <div className="f1" style={{
                background: "#000000", border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 16, padding: "20px 26px", marginBottom: 14,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 8,
                    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <Mail size={13} color="#c0c0c0" />
                  </div>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: "#f0f2f8", fontFamily: "var(--fn)", letterSpacing: "-0.01em" }}>
                    Invite by Email
                  </span>
                  <span style={{ fontSize: 11.5, color: "var(--t3)", fontFamily: "var(--fn)" }}>
                    — send an invite link to anyone
                  </span>
                </div>
                <form onSubmit={handleInvite} style={{ display: "flex", gap: 8 }}>
                  <div style={{
                    flex: 1, display: "flex", alignItems: "center", gap: 8,
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 10, padding: "0 13px",
                    transition: "border-color .15s",
                  }}
                    onFocusCapture={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"}
                    onBlurCapture={e  => e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"}
                  >
                    <Mail size={13} color="var(--t5)" style={{ flexShrink: 0 }} />
                    <input
                      required type="email" value={inviteEmail}
                      onChange={e => setInviteEmail(e.target.value)}
                      placeholder="colleague@email.com"
                      className="si"
                      style={{
                        flex: 1, background: "transparent", border: "none",
                        color: "#f0f2f8", fontSize: 13,
                        fontFamily: "var(--fn)", padding: "10px 0",
                      }}
                    />
                  </div>
                  <button
                    type="submit" disabled={sending}
                    style={{
                      display: "flex", alignItems: "center", gap: 6,
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: 10, padding: "0 16px",
                      color: "#e0e0e0", fontSize: 13, fontFamily: "var(--fn)", fontWeight: 500,
                      cursor: sending ? "not-allowed" : "pointer",
                      opacity: sending ? 0.6 : 1,
                      whiteSpace: "nowrap",
                      transition: "background .15s",
                    }}
                    onMouseEnter={e => { if (!sending) e.currentTarget.style.background = "rgba(255,255,255,0.1)"; }}
                    onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.06)"}
                  >
                    {sending ? <><Spinner size={11} /> Sending…</> : "Send Invite"}
                  </button>
                </form>
              </div>
            )}

            {/* ── Members list ── */}
            <div className="f1" style={{
              background: "#000000", border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 16, overflow: "hidden",
            }}>
              {/* Header */}
              <div style={{
                padding: "14px 20px",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                background: "rgba(255,255,255,0.015)",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Users size={14} color="var(--t4)" />
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: "#f0f2f8", fontFamily: "var(--fn)", letterSpacing: "-0.01em" }}>
                    Members
                  </span>
                  <span style={{
                    fontSize: 11, fontFamily: "var(--mo)", color: "var(--t3)",
                    background: "rgba(255,255,255,0.06)", padding: "2px 8px",
                    borderRadius: 99, border: "1px solid rgba(255,255,255,0.09)",
                  }}>
                    {members.length}
                  </span>
                </div>

                {isAdmin && (
                  <button
                    onClick={openAddModal}
                    style={{
                      display: "flex", alignItems: "center", gap: 6,
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: 9, padding: "6px 13px",
                      color: "#e0e0e0", fontSize: 12, fontFamily: "var(--fn)", fontWeight: 500,
                      cursor: "pointer", transition: "background .15s, border-color .15s",
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)";  e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }}
                  >
                    <UserPlus size={12} strokeWidth={2.5} /> Add Member
                  </button>
                )}
              </div>

              {/* Column headers */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "1fr 110px 120px",
                padding: "7px 20px", gap: 12,
                borderBottom: "1px solid rgba(255,255,255,0.04)",
              }}>
                {[
                  { label: "Member",  center: false },
                  { label: "Role",    center: true  },
                  { label: "Actions", center: true  },
                ].map(({ label, center }, i) => (
                  <span key={i} style={{
                    fontSize: 10.5, color: "var(--t4)", textTransform: "uppercase",
                    letterSpacing: "0.07em", fontFamily: "var(--fn)", fontWeight: 600,
                    textAlign: center ? "center" : "left",
                  }}>{label}</span>
                ))}
              </div>

              {/* Rows */}
              {members.length === 0 ? (
                <div style={{ textAlign: "center", padding: "56px 0" }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 12,
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.07)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 12px",
                  }}>
                    <Users size={20} color="var(--t5)" />
                  </div>
                  <p style={{ color: "var(--t3)", fontSize: 13.5, fontFamily: "var(--fn)" }}>No members yet.</p>
                </div>
              ) : (
                <div style={{ padding: "4px 0" }}>
                  {members.map((m, i) => {
                    const name  = m.user?.name  || "Unknown";
                    const email = m.user?.email || "";
                    const isMe  = m.user?._id?.toString() === user?._id?.toString();
                    const isAdminMember = m.role === "admin";

                    return (
                      <div
                        key={m.user?._id ?? i}
                        className="mrow"
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 110px 120px",
                          alignItems: "center",
                          padding: "11px 20px", gap: 12,
                          borderBottom: i < members.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                          borderRadius: 8, margin: "0 4px",
                        }}
                      >
                        {/* Avatar + info */}
                        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                          <div style={{
                            width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
                            background: avatarGrad(m.user?._id ?? String(i)),
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 11, fontWeight: 700, color: "#fff",
                          }}>
                            {m.user?.avatar
                              ? <img src={m.user.avatar} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
                              : initials(name)
                            }
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                              <span style={{ fontSize: 13.5, fontWeight: 600, color: "#f0f2f8", fontFamily: "var(--fn)", letterSpacing: "-0.01em" }}>
                                {name}
                              </span>
                              {isMe && (
                                <span className="chip" style={{ color: "#e0e0e0", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", fontSize: 10.5 }}>
                                  You
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: 11.5, color: "#8a90a8", fontFamily: "var(--fn)", marginTop: 1 }}>{email}</p>
                          </div>
                        </div>

                        {/* Role chip */}
                        <div style={{ display: "flex", justifyContent: "center" }}>
                          {isAdminMember ? (
                            <span className="chip" style={{ color: "#e0e0e0", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}>
                              Admin
                            </span>
                          ) : (
                            <span className="chip" style={{ color: "#808080", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                              Member
                            </span>
                          )}
                        </div>

                        {/* Actions */}
                        <div style={{ display: "flex", justifyContent: "center", gap: 6 }}>
                          {isAdmin && !isMe ? (
                            <>
                              <button
                                onClick={() => handleRoleChange(m.user._id, isAdminMember ? "member" : "admin")}
                                style={{
                                  fontSize: 12, padding: "5px 11px", borderRadius: 8,
                                  border: "1px solid rgba(255,255,255,0.08)",
                                  background: "rgba(255,255,255,0.03)",
                                  color: "#9aa0b8", cursor: "pointer",
                                  fontFamily: "var(--fn)", fontWeight: 500,
                                  transition: "all .15s",
                                }}
                                onMouseEnter={e => { e.currentTarget.style.color = "#e0e0e0"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"; e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                                onMouseLeave={e => { e.currentTarget.style.color = "#9aa0b8"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
                              >
                                {isAdminMember ? "Demote" : "Promote"}
                              </button>
                              <button
                                onClick={() => handleRemove(m.user._id)}
                                style={{
                                  display: "flex", alignItems: "center", justifyContent: "center",
                                  width: 30, height: 30, borderRadius: 8,
                                  border: "1px solid rgba(255,255,255,0.07)",
                                  background: "transparent", color: "var(--t5)", cursor: "pointer",
                                  transition: "all .15s",
                                }}
                                onMouseEnter={e => { e.currentTarget.style.color = "#f07878"; e.currentTarget.style.borderColor = "rgba(240,120,120,0.25)"; e.currentTarget.style.background = "rgba(240,120,120,0.07)"; }}
                                onMouseLeave={e => { e.currentTarget.style.color = "var(--t5)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.background = "transparent"; }}
                              >
                                <UserMinus size={13} />
                              </button>
                            </>
                          ) : (
                            <span style={{ fontSize: 12, color: "var(--t5)", fontFamily: "var(--fn)" }}>—</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </main>
      </div>

      {/* ── Add Member Modal ── */}
      {showAddModal && (
        <div
          onClick={e => e.target === e.currentTarget && setShowAddModal(false)}
          style={{
            position: "fixed", inset: 0,
            background: "rgba(0,0,0,0.7)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 50, padding: 16,
          }}
        >
          <div style={{
            background: "#000000",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 18,
            width: "100%", maxWidth: 460,
            boxShadow: "0 40px 100px rgba(0,0,0,0.8)",
            overflow: "hidden",
            display: "flex", flexDirection: "column",
            maxHeight: "80vh",
          }}>
            {/* Modal header */}
            <div style={{
              padding: "20px 22px 16px",
              borderBottom: "1px solid rgba(255,255,255,0.07)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              flexShrink: 0,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 9,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <UserPlus size={14} color="#e0e0e0" />
                </div>
                <div>
                  <p style={{ fontSize: 15, fontWeight: 600, color: "#f0f2f8", fontFamily: "var(--fn)", letterSpacing: "-0.02em" }}>Add Members</p>
                  <p style={{ fontSize: 11.5, color: "var(--t4)", fontFamily: "var(--fn)", marginTop: 1 }}>
                    Select users to add to <span style={{ color: "var(--t3)" }}>{team?.name}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                style={{
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 8, cursor: "pointer", color: "var(--t4)",
                  display: "flex", padding: 6, transition: "color .15s, background .15s",
                }}
                onMouseEnter={e => { e.currentTarget.style.color = "var(--t2)"; e.currentTarget.style.background = "rgba(255,255,255,0.07)"; }}
                onMouseLeave={e => { e.currentTarget.style.color = "var(--t4)"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
              >
                <X size={13} />
              </button>
            </div>

            {/* Search */}
            <div style={{ padding: "12px 22px", flexShrink: 0, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 8,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.09)",
                borderRadius: 10, padding: "8px 13px",
                transition: "border-color .15s",
              }}
                onFocusCapture={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"}
                onBlurCapture={e  => e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)"}
              >
                <Search size={13} color="var(--t4)" style={{ flexShrink: 0 }} />
                <input
                  className="si"
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  placeholder="Search by name or email…"
                  style={{ background: "transparent", border: "none", color: "#f0f2f8", fontSize: 13, fontFamily: "var(--fn)", width: "100%" }}
                  autoFocus
                />
                {userSearch && (
                  <button onClick={() => setUserSearch("")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--t4)", display: "flex", padding: 0 }}>
                    <X size={11} />
                  </button>
                )}
              </div>
            </div>

            {/* Selection summary */}
            {selectedUsers.length > 0 && (
              <div style={{
                padding: "8px 22px", flexShrink: 0,
                background: "rgba(255,255,255,0.03)",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#e0e0e0", flexShrink: 0 }} />
                <span style={{ fontSize: 12, color: "#e0e0e0", fontFamily: "var(--fn)", fontWeight: 500 }}>
                  {selectedUsers.length} user{selectedUsers.length > 1 ? "s" : ""} selected
                </span>
                <button
                  onClick={() => setSelectedUsers([])}
                  style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "var(--t4)", fontSize: 11.5, fontFamily: "var(--fn)", display: "flex", alignItems: "center", gap: 4 }}
                >
                  Clear <X size={10} />
                </button>
              </div>
            )}

            {/* User list */}
            <div style={{ flex: 1, overflowY: "auto", padding: "6px 10px" }}>
              {loadingUsers ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "8px 0" }}>
                  {[1,2,3,4].map(i => (
                    <div key={i} className="sk" style={{ height: 52, borderRadius: 10, opacity: 0.2 + i * 0.07 }} />
                  ))}
                </div>
              ) : filteredUsers.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 0" }}>
                  <p style={{ fontSize: 13.5, color: "var(--t3)", fontFamily: "var(--fn)" }}>
                    {userSearch ? "No users match your search." : "All users are already members."}
                  </p>
                </div>
              ) : filteredUsers.map((u, i) => {
                const selected = selectedUsers.includes(u._id);
                return (
                  <div
                    key={u._id}
                    className="urow"
                    onClick={() => toggleUser(u._id)}
                    style={{
                      display: "flex", alignItems: "center", gap: 12,
                      padding: "10px 12px",
                      background: selected ? "rgba(255,255,255,0.05)" : "transparent",
                      border: selected ? "1px solid rgba(255,255,255,0.12)" : "1px solid transparent",
                      borderRadius: 10, margin: "2px 0",
                      transition: "all .15s",
                    }}
                  >
                    {/* Avatar */}
                    <div style={{
                      width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
                      background: avatarGrad(u._id ?? String(i)),
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 11, fontWeight: 700, color: "#fff",
                    }}>
                      {initials(u.name || u.email)}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13.5, fontWeight: 600, color: "#f0f2f8", fontFamily: "var(--fn)", letterSpacing: "-0.01em" }}>
                        {u.name || "Unnamed"}
                      </p>
                      <p style={{ fontSize: 11.5, color: "#8a90a8", fontFamily: "var(--fn)", marginTop: 1 }}>
                        {u.email}
                      </p>
                    </div>

                    {/* Checkbox */}
                    <div style={{
                      width: 20, height: 20, borderRadius: 6, flexShrink: 0,
                      border: selected ? "1px solid rgba(255,255,255,0.35)" : "1px solid rgba(255,255,255,0.12)",
                      background: selected ? "rgba(255,255,255,0.12)" : "transparent",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all .15s",
                    }}>
                      {selected && <Check size={11} color="#ffffff" strokeWidth={2.5} />}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div style={{
              padding: "14px 22px",
              borderTop: "1px solid rgba(255,255,255,0.07)",
              display: "flex", gap: 8, flexShrink: 0,
            }}>
              <button
                onClick={() => setShowAddModal(false)}
                style={{
                  flex: 1, padding: "9px", borderRadius: 10,
                  background: "transparent", border: "1px solid rgba(255,255,255,0.08)",
                  color: "var(--t3)", fontSize: 13, fontFamily: "var(--fn)",
                  cursor: "pointer", transition: "border-color .15s, color .15s",
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)"; e.currentTarget.style.color = "var(--t2)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "var(--t3)"; }}
              >
                Cancel
              </button>
              <button
                onClick={handleAddMembers}
                disabled={!selectedUsers.length || addingMembers}
                style={{
                  flex: 2, padding: "9px", borderRadius: 10,
                  background: selectedUsers.length ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.03)",
                  border: selectedUsers.length ? "1px solid rgba(255,255,255,0.18)" : "1px solid rgba(255,255,255,0.06)",
                  color: selectedUsers.length ? "#f0f0f0" : "var(--t5)",
                  fontSize: 13, fontFamily: "var(--fn)", fontWeight: 500,
                  cursor: selectedUsers.length && !addingMembers ? "pointer" : "not-allowed",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                  transition: "all .15s",
                }}
                onMouseEnter={e => { if (selectedUsers.length && !addingMembers) { e.currentTarget.style.background = "rgba(255,255,255,0.12)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)"; }}}
                onMouseLeave={e => { if (selectedUsers.length) { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"; }}}
              >
                {addingMembers
                  ? <><Spinner size={12} /> Adding…</>
                  : selectedUsers.length
                    ? `Add ${selectedUsers.length} Member${selectedUsers.length > 1 ? "s" : ""}`
                    : "Select members to add"
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
}