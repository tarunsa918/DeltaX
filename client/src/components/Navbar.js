"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { Bell, CheckCheck, Search, LogOut, Pencil, X, Users, Check, FolderKanban, Bug, ArrowUpRight, Menu } from "lucide-react";
import api from "@/lib/axios";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { useRouter, usePathname } from "next/navigation";
import Link from 'next/link';

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const routeLabel = (pathname) => {
  if (!pathname) return "Dashboard";
  if (pathname.includes("/projects")) return "Projects";
  if (pathname.includes("/teams"))    return "Teams";
  if (pathname.includes("/issues"))   return "Issues";
  if (pathname.includes("/invite"))   return "Invite";
  if (pathname.includes("/calendar")) return "Calendar";
  if (pathname.includes("/todos"))    return "My Todos";
  return "Dashboard";
};

const AVATAR_COLORS = [
  "#6366f1","#8b5cf6","#ec4899",
  "#ef4444","#f59e0b","#10b981",
  "#06b6d4","#3b82f6","#84cc16",
];

const TYPE_COLORS = {
  Bug:         { bg: "rgba(248,113,113,0.12)", color: "#f87171" },
  Feature:     { bg: "rgba(167,139,250,0.12)", color: "#a78bfa" },
  Improvement: { bg: "rgba(96,165,250,0.12)",  color: "#60a5fa" },
  Task:        { bg: "rgba(148,163,184,0.1)",  color: "#94a3b8" },
};

const PRIORITY_COLORS = {
  High:   "#f0836a",
  Medium: "#94a8e8",
  Low:    "#6e7a96",
};

// ── Invite Card ───────────────────────────────────────────────────────────────
function InviteCard({ invite, onAccept, onDecline, accepting, declining }) {
  const teamName    = invite.meta?.teamName || invite.teamId?.name || "a team";
  const inviterName = invite.actor?.name    || invite.invitedBy?.name || "Someone";
  const avatarColor = invite.actor?.avatarColor || invite.invitedBy?.avatarColor || "#6366f1";

  return (
    <div style={{
      display: "flex", flexDirection: "column", gap: 10,
      padding: "12px 16px",
      background: "rgba(124,143,245,0.05)",
      borderBottom: "1px solid rgba(255,255,255,0.05)",
      borderLeft: "2px solid rgba(124,143,245,0.4)",
    }}>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
        <div style={{
          width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
          background: `linear-gradient(135deg, ${avatarColor}, ${avatarColor}bb)`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 12, fontWeight: 700, color: "#fff",
        }}>
          {inviterName[0]?.toUpperCase() ?? "?"}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 13, color: "#e2e8f0", lineHeight: 1.45 }}>
            <span style={{ fontWeight: 600, color: "#a0b0f4" }}>{inviterName}</span>
            {" invited you to join "}
            <span style={{ fontWeight: 600, color: "#f0f2f8" }}>"{teamName}"</span>
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
            <Users size={10} color="#6366f1" />
            <span style={{ fontSize: 11, color: "#475569" }}>Team invite</span>
            <span style={{ fontSize: 11, color: "#334155" }}>· {timeAgo(invite.createdAt)}</span>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 7, paddingLeft: 42 }}>
        <button onClick={() => onAccept(invite)} disabled={accepting || declining}
          style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: "6px 0", borderRadius: 7, background: "rgba(92,200,184,0.12)", border: "1px solid rgba(92,200,184,0.25)", color: "#5cc8b8", fontSize: 12, fontWeight: 500, cursor: accepting ? "not-allowed" : "pointer", opacity: declining ? 0.4 : 1, transition: "background .15s" }}
          onMouseEnter={e => { if (!accepting && !declining) e.currentTarget.style.background = "rgba(92,200,184,0.2)"; }}
          onMouseLeave={e => e.currentTarget.style.background = "rgba(92,200,184,0.12)"}
        >
          {accepting ? <span style={{ width: 11, height: 11, border: "2px solid rgba(92,200,184,0.3)", borderTopColor: "#5cc8b8", borderRadius: "50%", display: "inline-block", animation: "spin .7s linear infinite" }} /> : <Check size={11} strokeWidth={2.5} />}
          {accepting ? "Joining…" : "Accept"}
        </button>
        <button onClick={() => onDecline(invite)} disabled={accepting || declining}
          style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: "6px 0", borderRadius: 7, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", color: "#626880", fontSize: 12, fontWeight: 500, cursor: declining ? "not-allowed" : "pointer", opacity: accepting ? 0.4 : 1, transition: "all .15s" }}
          onMouseEnter={e => { if (!accepting && !declining) { e.currentTarget.style.color = "#f07878"; e.currentTarget.style.borderColor = "rgba(240,120,120,0.25)"; e.currentTarget.style.background = "rgba(240,120,120,0.07)"; }}}
          onMouseLeave={e => { e.currentTarget.style.color = "#626880"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
        >
          {declining ? <span style={{ width: 11, height: 11, border: "2px solid rgba(255,255,255,0.1)", borderTopColor: "#626880", borderRadius: "50%", display: "inline-block", animation: "spin .7s linear infinite" }} /> : <X size={11} strokeWidth={2.5} />}
          {declining ? "Declining…" : "Decline"}
        </button>
      </div>
    </div>
  );
}
function TrialBadge() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [daysLeft, setDaysLeft] = useState(null);
  const [plan, setPlan] = useState(null);

  const hideOn = ["/", "/login", "/register"];

 useEffect(() => {
  if (authLoading || !user) return;
  if (hideOn.includes(pathname)) return;

  const fetchStatus = () => {
    api.get("/subscription/status")
      .then(({ data }) => { setDaysLeft(data.daysLeft); setPlan(data.plan); })
      .catch(() => {});
  };

  fetchStatus(); // fetch on mount

  // Re-fetch when tab becomes visible again (after payment redirect)
  const handleVisibility = () => {
    if (document.visibilityState === "visible") fetchStatus();
  };
  document.addEventListener("visibilitychange", handleVisibility);
  return () => document.removeEventListener("visibilitychange", handleVisibility);

}, [user, authLoading, pathname]);


  if (hideOn.includes(pathname)) return null;
  if (plan === "pro" || daysLeft === null) return null;
  const isUrgent = daysLeft <= 2;

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "6px 12px", borderRadius: 8,
      background: isUrgent ? "rgba(239,68,68,0.1)" : "rgba(255,255,255,0.05)",
      border: `1px solid ${isUrgent ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.1)"}`,
      flexShrink: 0,
    }}>
      <span style={{ fontSize: 12, color: isUrgent ? "#f87171" : "#e2e8f0", whiteSpace: "nowrap" }} className="max-md:!hidden">
        {daysLeft === 0 ? "Trial expires today" : `${daysLeft}d left on trial`}
      </span>
      <button onClick={() => {
        const event = new CustomEvent("open-paywall");
        window.dispatchEvent(event);
      }} style={{
        fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 6,
        background: isUrgent ? "#ef4444" : "#fff",
        color: isUrgent ? "#fff" : "#000", border: "none", cursor: "pointer", whiteSpace: "nowrap",
      }}>
        Upgrade
      </button>
    </div>
  );
}
export default function Navbar() {
  const { user, setUser } = useAuth();
  const router   = useRouter();
  const pathname = usePathname();

  const [notifications, setNotifications] = useState([]);
  const [invites,       setInvites]       = useState([]);
  const [bellOpen,  setBellOpen]  = useState(false);
  const [profOpen,  setProfOpen]  = useState(false);
  const [editOpen,  setEditOpen]  = useState(false);
  const [inviteLoading, setInviteLoading] = useState({});
  const [editName,  setEditName]  = useState("");
  const [editColor, setEditColor] = useState("#6366f1");
  const [saving,    setSaving]    = useState(false);

  // ── Search state ──────────────────────────────────────
  const [search,        setSearch]        = useState("");
  const [searchOpen,    setSearchOpen]    = useState(false);
  const [searchResults, setSearchResults] = useState({ projects: [], issues: [] });
  const [searching,     setSearching]     = useState(false);
  const searchRef   = useRef(null);
  const searchTimer = useRef(null);
  // ─────────────────────────────────────────────────────

  const bellRef   = useRef(null);
  const profRef   = useRef(null);
  const socketRef = useRef(null);
  const [userPlan, setUserPlan] = useState(null);

  const unreadCount  = notifications.filter(n => !n.read).length + invites.length;
  const avatarColor  = user?.avatarColor || "#6366f1";
  const avatarLetter = user?.name?.[0]?.toUpperCase() ?? "U";

 

 useEffect(() => {
  if (!user) return;
  api.get("/notifications").then(({ data }) => setNotifications(data)).catch(() => {});
  api.get("/invite/my-invites").then(({ data }) => setInvites(data)).catch(() => {});
  api.get("/subscription/status").then(({ data }) => setUserPlan(data.plan)).catch(() => {});

  // Re-fetch plan when tab becomes visible after payment
  const handleVisibility = () => {
    if (document.visibilityState === "visible") {
      api.get("/subscription/status")
        .then(({ data }) => setUserPlan(data.plan))
        .catch(() => {});
    }
  };
  document.addEventListener("visibilitychange", handleVisibility);
  return () => document.removeEventListener("visibilitychange", handleVisibility);
}, [user]);
useEffect(() => {
  if (!user) return;
  const socket = io(
    process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "http://localhost:5000",
    { transports: ["websocket"] }
  );
  socketRef.current = socket;
  socket.on("connect", () => socket.emit("join", user._id));
  socket.on("notification", (n) => {
    if (n.type === "team_invite") {
      setInvites(prev => [n, ...prev]);
      toast(n.message, { duration: 4000 });
    } else {
      setNotifications(prev => [n, ...prev]);
      toast(n.message, { duration: 3000 });
    }
  });
  return () => socket.disconnect();
}, [user]);




  useEffect(() => {
    const h = (e) => {
      if (bellRef.current   && !bellRef.current.contains(e.target))   setBellOpen(false);
      if (profRef.current   && !profRef.current.contains(e.target))   setProfOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  // ── debounced search — queries projects + issues in parallel ──
  useEffect(() => {
    if (!search.trim()) {
      setSearchResults({ projects: [], issues: [] });
      setSearchOpen(false);
      return;
    }
    setSearching(true);
    setSearchOpen(true);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(async () => {
      try {
        const q = encodeURIComponent(search.trim());
        const [projRes, issueRes] = await Promise.allSettled([
          api.get(`/projects?search=${q}`),
          api.get(`/issues?search=${q}`),
        ]);

        const allProjects = projRes.status === "fulfilled" ? (projRes.value.data || []) : [];
        const allIssues   = issueRes.status === "fulfilled" ? (issueRes.value.data || []) : [];

        const term = search.toLowerCase();

        // client-side filter as fallback (backend may not support ?search=)
        const projects = allProjects
          .filter(p => p.name?.toLowerCase().includes(term) || p.description?.toLowerCase().includes(term))
          .slice(0, 4);

        const issues = allIssues
          .filter(i => i.title?.toLowerCase().includes(term) || i.description?.toLowerCase().includes(term))
          .slice(0, 5);

        setSearchResults({ projects, issues });
      } catch {
        setSearchResults({ projects: [], issues: [] });
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(searchTimer.current);
  }, [search]);

  const handleMarkAllRead = async () => {
    try {
      await api.put("/notifications/mark-all-read");
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch {}
  };

  const handleMarkRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    } catch {}
  };

  const handleAcceptInvite = async (invite) => {
    const inviteId = invite._id || invite.meta?.inviteId;
    const token    = invite.token || invite.meta?.token;
    if (!token) return toast.error("Missing invite token");
    setInviteLoading(prev => ({ ...prev, [inviteId]: "accepting" }));
    try {
      await api.get(`/invite/teams/invite/accept/${token}`);
      toast.success(`You joined "${invite.meta?.teamName || "the team"}"!`);
      setInvites(prev => prev.filter(i => (i._id || i.meta?.inviteId) !== inviteId));
      router.push("/teams");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to accept invite");
    } finally {
      setInviteLoading(prev => ({ ...prev, [inviteId]: null }));
    }
  };

  const handleDeclineInvite = async (invite) => {
    const inviteId = invite._id || invite.meta?.inviteId;
    if (!inviteId) return;
    setInviteLoading(prev => ({ ...prev, [inviteId]: "declining" }));
    try {
      await api.post(`/invite/teams/${inviteId}/decline`);
      toast.success("Invite declined");
      setInvites(prev => prev.filter(i => (i._id || i.meta?.inviteId) !== inviteId));
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to decline invite");
    } finally {
      setInviteLoading(prev => ({ ...prev, [inviteId]: null }));
    }
  };

  const openEdit = () => {
    setEditName(user?.name || "");
    setEditColor(user?.avatarColor || "#6366f1");
    setProfOpen(false);
    setEditOpen(true);
  };
const handleSave = async () => {
  if (!editName.trim()) return;
  setSaving(true);
  try {
    const { data } = await api.put("/auth/profile", { name: editName.trim(), avatarColor: editColor });
    
    // ✅ Update context state
    setUser(prev => ({ ...prev, name: data.name, avatarColor: data.avatarColor }));
    
    // ✅ ADD THIS — sync localStorage or refresh will revert changes
    const stored = JSON.parse(localStorage.getItem("user") || "{}");
    localStorage.setItem("user", JSON.stringify({
      ...stored,
      name: data.name,
      avatarColor: data.avatarColor,
    }));

    toast.success("Profile updated!");
    setEditOpen(false);
  } catch (err) {
    toast.error(err.response?.data?.message || "Failed to save");
  } finally { setSaving(false); }
};

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const clearSearch = () => {
    setSearch("");
    setSearchOpen(false);
    setSearchResults({ projects: [], issues: [] });
  };

  const goToProject = (id) => { clearSearch(); router.push(`/projects/${id}`); };
  const goToIssue   = (id) => { clearSearch(); router.push(`/issues/${id}`); };

  if (!user) return null;

  const hasInvites   = invites.length > 0;
  const hasUnread    = notifications.filter(n => !n.read).length > 0;
  const totalResults = searchResults.projects.length + searchResults.issues.length;
  

  return (
    <>
      <header style={{
        position: "sticky", top: 0, zIndex: 40,
        background: "#000000",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        height: 60,
        display: "flex", alignItems: "center",
        padding: "0 24px", gap: 16,
      }} className="max-md:!px-4 max-md:!gap-3">

        {/* ── Logo ── */}
        {/* Logo (toggles sidebar on mobile, goes home on desktop) */}
          <div onClick={(e) => {
            if (window.innerWidth < 768) {
              e.preventDefault();
              window.dispatchEvent(new Event('toggle-mobile-sidebar'));
            } else {
              router.push("/");
            }
          }} style={{ display:"inline-flex", alignItems:"center", gap:10, flexShrink:0 }}
             className='cursor-pointer max-md:!gap-2'>
             
          {/* Desktop Logo */}
          <div style={{
            width:32, height:32, background:"#000",
            border:"1px solid rgba(255,255,255,0.2)", borderRadius:9,
            display:"flex", alignItems:"center", justifyContent:"center",
            position:"relative", overflow:"hidden", flexShrink:0,
          }} className="max-md:!hidden">
            <div style={{ color: "#fff", fontSize: 16, fontWeight: 700, lineHeight: 1, letterSpacing: "-1px" }}>ΔX</div>
          </div>
            <span style={{ fontFamily:"inherit", fontSize:18, fontWeight:700, color:"#fff", letterSpacing:"-0.04em" }} className="max-md:!hidden">DeltaX</span>
            
          {/* Mobile Hamburger Menu */}
          <div className="hidden max-md:flex items-center justify-center p-1.5 rounded-lg text-white/90 hover:bg-white/10 active:bg-white/20 transition-colors">
            <Menu size={24} strokeWidth={2} />
          </div>
        </div>

        {/* ── spacer pushes search to center-ish ── */}
        <div style={{ flex:1 }} />

        {/* ── Search with dropdown ── */}
        <div ref={searchRef} style={{ position: "relative", flexShrink: 0 }} className="max-md:!flex-1">
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            background: searchOpen ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.04)",
            border: `1px solid ${searchOpen ? "rgba(124,143,245,0.35)" : "rgba(255,255,255,0.08)"}`,
            borderRadius: 9, padding: "7px 12px",
            width: 240, transition: "all .2s",
          }} className="max-md:!w-full max-md:!px-2 max-md:!py-1.5">
            <Search size={13} color={searchOpen ? "#7c8ff5" : "#475569"} style={{ flexShrink: 0 }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              onFocus={() => { if (search.trim()) setSearchOpen(true); }}
              placeholder="Search issues, projects…"
              style={{ background: "transparent", border: "none", outline: "none", color: "#e2e8f0", fontSize: 13, width: "100%", fontFamily: "inherit" }}
            />
            {search && (
              <button onClick={clearSearch} style={{ background: "none", border: "none", cursor: "pointer", color: "#475569", padding: 0, display: "flex", flexShrink: 0 }}>
                <X size={12} />
              </button>
            )}
          </div>

          {/* Search results dropdown */}
          {searchOpen && (
            <div style={{
              position: "absolute", top: "calc(100% + 8px)", right: 0, width: 390,
              background: "#0c0e15", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 12, boxShadow: "0 20px 60px rgba(0,0,0,0.7)",
              overflow: "hidden", zIndex: 50, animation: "fadeDown .15s ease",
            }} className="max-md:!fixed max-md:!top-[60px] max-md:!left-0 max-md:!w-full max-md:!max-h-[80vh] max-md:!overflow-y-auto max-md:!rounded-none max-md:!border-x-0">

              {/* Searching spinner */}
              {searching && (
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px" }}>
                  <span style={{ width: 14, height: 14, border: "2px solid rgba(124,143,245,0.2)", borderTopColor: "#7c8ff5", borderRadius: "50%", display: "inline-block", animation: "spin .7s linear infinite", flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: "#64748b" }}>Searching…</span>
                </div>
              )}

              {/* No results */}
              {!searching && totalResults === 0 && search.trim() && (
                <div style={{ padding: "28px 16px", textAlign: "center" }}>
                  <Search size={22} color="#1e293b" style={{ margin: "0 auto 8px", display: "block" }} />
                  <p style={{ margin: 0, fontSize: 13, color: "#475569" }}>
                    No results for "<span style={{ color: "#64748b" }}>{search}</span>"
                  </p>
                </div>
              )}

              {/* Projects */}
              {!searching && searchResults.projects.length > 0 && (
                <div>
                  <div style={{ padding: "10px 16px 5px", display: "flex", alignItems: "center", gap: 6 }}>
                    <FolderKanban size={10} color="#7c8ff5" />
                    <span style={{ fontSize: 10, color: "#7c8ff5", fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase" }}>Projects</span>
                  </div>
                  {searchResults.projects.map(proj => (
                    <div key={proj._id} onClick={() => goToProject(proj._id)}
                      style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 16px", cursor: "pointer", transition: "background .12s" }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <div style={{ width: 28, height: 28, borderRadius: 7, background: "rgba(124,143,245,0.1)", border: "1px solid rgba(124,143,245,0.18)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 12, fontWeight: 600, color: "#7c8ff5" }}>
                        {proj.name?.[0]?.toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 13, color: "#e2e8f0", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{proj.name}</p>
                        {proj.description && (
                          <p style={{ margin: 0, fontSize: 11, color: "#475569", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{proj.description}</p>
                        )}
                      </div>
                      <ArrowUpRight size={13} color="#334155" style={{ flexShrink: 0 }} />
                    </div>
                  ))}
                </div>
              )}

              {/* Divider */}
              {!searching && searchResults.projects.length > 0 && searchResults.issues.length > 0 && (
                <div style={{ height: 1, background: "rgba(255,255,255,0.05)", margin: "2px 0" }} />
              )}

              {/* Issues */}
              {!searching && searchResults.issues.length > 0 && (
                <div>
                  <div style={{ padding: "10px 16px 5px", display: "flex", alignItems: "center", gap: 6 }}>
                    <Bug size={10} color="#f0836a" />
                    <span style={{ fontSize: 10, color: "#f0836a", fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase" }}>Issues</span>
                  </div>
                  {searchResults.issues.map(issue => {
                    const typeStyle     = TYPE_COLORS[issue.type]         || TYPE_COLORS.Task;
                    const priorityColor = PRIORITY_COLORS[issue.priority] || "#6e7a96";
                    return (
                      <div key={issue._id} onClick={() => goToIssue(issue._id)}
                        style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 16px", cursor: "pointer", transition: "background .12s" }}
                        onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                      >
                        <div style={{ width: 7, height: 7, borderRadius: "50%", background: typeStyle.color, flexShrink: 0, marginLeft: 4 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: 13, color: "#e2e8f0", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{issue.title}</p>
                          {issue.project?.name && (
                            <p style={{ margin: 0, fontSize: 11, color: "#475569" }}>{issue.project.name}</p>
                          )}
                        </div>
                        <div style={{ display: "flex", gap: 5, flexShrink: 0 }}>
                          <span style={{ fontSize: 10, padding: "2px 6px", borderRadius: 4, background: typeStyle.bg, color: typeStyle.color, fontWeight: 500 }}>{issue.type}</span>
                          <span style={{ fontSize: 10, padding: "2px 6px", borderRadius: 4, background: `${priorityColor}18`, color: priorityColor, fontWeight: 500 }}>{issue.priority}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Footer */}
              {!searching && totalResults > 0 && (
                <div style={{ padding: "8px 16px", borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex" }}>
                  <span style={{ fontSize: 11, color: "#334155" }}>{totalResults} result{totalResults !== 1 ? "s" : ""}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Right side: bell + avatar ── */}
        {/* ── Right side: bell + avatar ── */}
<div style={{ display:"flex", alignItems:"center", gap:8, flexShrink:0 }} className="max-md:!gap-2">
  <TrialBadge />

        {/* ── Bell ── */}
        <div ref={bellRef} style={{ position: "relative", flexShrink: 0 }}>
          <button onClick={() => { setBellOpen(o => !o); setProfOpen(false); }}
            style={{ position: "relative", width: 36, height: 36, borderRadius: 9, background: "#000000", border: `1px solid ${bellOpen ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.08)"}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all .2s" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
            onMouseLeave={e => e.currentTarget.style.background = "#000000"}
          >
            <Bell size={16} color={bellOpen ? "#ffffff" : "#94a3b8"} />
            {unreadCount > 0 && (
              <span style={{ position: "absolute", top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 9, background: hasInvites ? "#5cc8b8" : "#6366f1", color: "#fff", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px", border: "2px solid #07080c" }}>
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {bellOpen && (
            <div style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, width: 340, background: "#000000", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, boxShadow: "0 20px 60px rgba(0,0,0,0.6)", overflow: "hidden", animation: "fadeDown .15s ease", zIndex: 50 }}
            className="max-md:!fixed max-md:!top-[60px] max-md:!left-0 max-md:!w-full max-md:!max-h-[80vh] max-md:!rounded-none max-md:!border-x-0 max-md:!border-t-0">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontWeight: 600, fontSize: 14, color: "#f1f5f9" }}>Notifications</span>
                  {hasInvites && <span style={{ background: "rgba(92,200,184,0.12)", color: "#5cc8b8", fontSize: 11, fontWeight: 600, padding: "2px 7px", borderRadius: 20, border: "1px solid rgba(92,200,184,0.2)" }}>{invites.length} invite{invites.length > 1 ? "s" : ""}</span>}
                  {hasUnread && !hasInvites && <span style={{ background: "rgba(99,102,241,0.15)", color: "#818cf8", fontSize: 11, fontWeight: 600, padding: "2px 7px", borderRadius: 20 }}>{notifications.filter(n => !n.read).length} new</span>}
                </div>
                {hasUnread && (
                  <button onClick={handleMarkAllRead} style={{ display: "flex", alignItems: "center", gap: 4, background: "none", border: "none", color: "#6366f1", fontSize: 12, cursor: "pointer", fontWeight: 500 }}>
                    <CheckCheck size={13} /> Mark all read
                  </button>
                )}
              </div>
              <div style={{ maxHeight: 420, overflowY: "auto" }}>
                {invites.length > 0 && (
                  <>
                    <div style={{ padding: "7px 16px 5px", display: "flex", alignItems: "center", gap: 6 }}>
                      <Users size={10} color="#5cc8b8" />
                      <span style={{ fontSize: 10, color: "#5cc8b8", fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase" }}>Team Invites</span>
                    </div>
                    {invites.map(invite => {
                      const id = invite._id || invite.meta?.inviteId;
                      return <InviteCard key={id} invite={invite} onAccept={handleAcceptInvite} onDecline={handleDeclineInvite} accepting={inviteLoading[id] === "accepting"} declining={inviteLoading[id] === "declining"} />;
                    })}
                  </>
                )}
                {notifications.length > 0 && (
                  <>
                    {invites.length > 0 && (
                      <div style={{ padding: "7px 16px 5px", display: "flex", alignItems: "center", gap: 6, borderTop: "1px solid rgba(255,255,255,0.05)", marginTop: 2 }}>
                        <Bell size={10} color="#94a3b8" />
                        <span style={{ fontSize: 10, color: "#475569", fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase" }}>Activity</span>
                      </div>
                    )}
                    {notifications.map((n, i) => (
                      <div key={n._id} onClick={() => {
                        if (!n.read) handleMarkRead(n._id);
                        if (n.issue) {
                          router.push(`/issues/${n.issue._id || n.issue}`);
                          setBellOpen(false);
                        } else if (n.project) {
                          router.push(`/projects/${n.project._id || n.project}`);
                          setBellOpen(false);
                        }
                      }}
                        style={{ display: "flex", gap: 12, padding: "12px 16px", borderBottom: i < notifications.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none", background: !n.read ? "rgba(99,102,241,0.05)" : "transparent", cursor: "pointer", transition: "background .15s" }}
                        onMouseEnter={e => { e.currentTarget.style.background = !n.read ? "rgba(99,102,241,0.1)" : "rgba(255,255,255,0.04)"; }}
                        onMouseLeave={e => { e.currentTarget.style.background = !n.read ? "rgba(99,102,241,0.05)" : "transparent"; }}
                      >
                        <div style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, background: n.type==="issue_assignment"?"#f0836a":n.type==="team_assignment"?"#5cc8b8":"#6366f1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#fff" }}>
                          {n.actor?.avatar ? <img src={n.actor.avatar} alt={n.actor.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} /> : (n.actor?.name?.[0]?.toUpperCase() ?? "?")}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: n.read ? "#64748b" : "#e2e8f0" }}>{n.message}</p>
                          <div style={{ display: "flex", gap: 6, marginTop: 4, alignItems: "center" }}>
                            {n.project && <span style={{ fontSize: 11, color: "#6366f1", background: "rgba(99,102,241,0.1)", padding: "1px 6px", borderRadius: 4 }}>{n.project.name}</span>}
                            <span style={{ fontSize: 11, color: "#334155" }}>{timeAgo(n.createdAt)}</span>
                          </div>
                        </div>
                        {!n.read && <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#6366f1", flexShrink: 0, marginTop: 6 }} />}
                      </div>
                    ))}
                  </>
                )}
                {notifications.length === 0 && invites.length === 0 && (
                  <div style={{ textAlign: "center", padding: "40px 20px" }}>
                    <Bell size={28} color="#1e293b" style={{ margin: "0 auto 10px", display: "block" }} />
                    <p style={{ color: "#334155", fontSize: 13, margin: 0 }}>No notifications yet</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Avatar + Profile dropdown ── */}
        <div ref={profRef} style={{ position: "relative", flexShrink: 0 }}>
          <button onClick={() => { setProfOpen(o => !o); setBellOpen(false); }}
            style={{ width: 34, height: 34, borderRadius: "50%", background: `linear-gradient(135deg, ${avatarColor}, ${avatarColor}bb)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff", cursor: "pointer", border: profOpen ? `2px solid ${avatarColor}` : "2px solid rgba(255,255,255,0.15)", transition: "border-color .2s" }}
          >
            {user?.avatar ? <img src={user.avatar} alt={user.name} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} /> : avatarLetter}
          </button>

          {profOpen && (
            <div style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, width: 220, background: "#000000", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, boxShadow: "0 20px 60px rgba(0,0,0,0.6)", overflow: "hidden", animation: "fadeDown .15s ease", zIndex: 50 }}
            className="max-md:!fixed max-md:!top-[60px] max-md:!left-0 max-md:!w-full max-md:!rounded-none max-md:!border-x-0 max-md:!border-t-0">
              <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", flexShrink: 0, background: `linear-gradient(135deg, ${avatarColor}, ${avatarColor}bb)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#fff" }}>
                    {user?.avatar ? <img src={user.avatar} alt={user.name} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} /> : avatarLetter}
                  </div>
                  <div style={{ minWidth: 0 }}>
                   <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#f1f5f9", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.name}</p>
  {userPlan === "pro" && (
    <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 4, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", letterSpacing: "0.05em", flexShrink: 0 }}>PRO</span>
  )}
</div>
<p style={{ margin: 0, fontSize: 11, color: "#475569", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.email}</p>
                  </div>
                </div>
              </div>
              <div style={{ padding: "6px" }}>
                <button onClick={openEdit} style={{ width: "100%", display: "flex", alignItems: "center", gap: 9, padding: "8px 10px", borderRadius: 8, background: "transparent", border: "none", color: "#c4c9d4", fontSize: 13, cursor: "pointer", transition: "background .15s", textAlign: "left" }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                ><Pencil size={14} color="#ffffff" /> Edit Profile</button>
                <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "4px 0" }} />
                <button onClick={handleLogout} style={{ width: "100%", display: "flex", alignItems: "center", gap: 9, padding: "8px 10px", borderRadius: 8, background: "transparent", border: "none", color: "#ef4444", fontSize: 13, cursor: "pointer", transition: "background .15s", textAlign: "left" }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                ><LogOut size={14} color="#ef4444" /> Log out</button>
              </div>
            </div>
          )}
        </div>

        </div>{/* end right-side group */}

        <style>{`
          @keyframes fadeDown { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
          @keyframes spin { to{transform:rotate(360deg)} }
        `}</style>
      </header>

      {/* ── Edit Profile Modal ── */}
      {editOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={e => { if (e.target === e.currentTarget) setEditOpen(false); }}>
          <div style={{ background: "#000000", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "28px", width: 360, boxShadow: "0 24px 80px rgba(0,0,0,0.7)", animation: "fadeDown .2s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#f1f5f9" }}>Edit Profile</h2>
              <button onClick={() => setEditOpen(false)} style={{ background: "transparent", border: "none", color: "#475569", cursor: "pointer", padding: 4, borderRadius: 6, display: "flex" }}
                onMouseEnter={e => e.currentTarget.style.color = "#f1f5f9"} onMouseLeave={e => e.currentTarget.style.color = "#475569"}
              ><X size={16} /></button>
            </div>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: `linear-gradient(135deg, ${editColor}, ${editColor}bb)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700, color: "#fff", border: `3px solid ${editColor}55`, transition: "background 0.2s, border-color 0.2s" }}>
                {editName?.[0]?.toUpperCase() || avatarLetter}
              </div>
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.4px" }}>Display Name</label>
              <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Your name" autoFocus
                style={{ width: "100%", boxSizing: "border-box", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 9, padding: "10px 12px", color: "#f1f5f9", fontSize: 14, outline: "none", transition: "border-color 0.2s" }}
                onFocus={e => e.target.style.borderColor = "rgba(255,255,255,0.3)"}
                onBlur={e  => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
                onKeyDown={e => e.key === "Enter" && handleSave()}
              />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.4px" }}>Avatar Color</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {AVATAR_COLORS.map(c => (
                  <button key={c} onClick={() => setEditColor(c)}
                    style={{ width: 28, height: 28, borderRadius: "50%", background: c, border: editColor === c ? "3px solid #fff" : "3px solid transparent", cursor: "pointer", transition: "border-color 0.15s, transform 0.15s", transform: editColor === c ? "scale(1.15)" : "scale(1)", outline: "none", boxShadow: editColor === c ? `0 0 0 2px ${c}` : "none" }}
                  />
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setEditOpen(false)} style={{ flex: 1, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 9, padding: "10px", color: "#94a3b8", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
              <button onClick={handleSave} disabled={!editName.trim() || saving}
                style={{ flex: 1, background: editName.trim() ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "rgba(255,255,255,0.06)", border: "none", borderRadius: 9, padding: "10px", color: editName.trim() ? "#fff" : "#475569", fontSize: 13, fontWeight: 600, cursor: editName.trim() ? "pointer" : "default", transition: "all 0.2s" }}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}