"use client";
import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { ArrowRight, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap');

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --bg:      #000000;
  --surface: #000000;
  --raised:  #000000;

  --border:  rgba(255,255,255,0.08);
  --border2: rgba(255,255,255,0.15);

  --t1: #f0f0f0;
  --t2: #aaaaaa;
  --t3: #666666;
  --t4: #333333;

  --fn: 'Geist', sans-serif;
  --mo: 'Geist Mono', monospace;
}

.dr {
  background: var(--bg) !important;
  color: var(--t1);
  font-family: var(--fn);
  -webkit-font-smoothing: antialiased;
  line-height: 1.5;
}

.dr aside,
.dr nav,
.dr [class*="side"],
.dr [class*="Side"],
.dr [class*="Sidebar"] {
  background: var(--bg) !important;
  border-right: 1px solid var(--border) !important;
}

.dc {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
  transition: border-color 0.15s;
}

.dc:hover {
  border-color: var(--border2);
}

.sc {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px 18px;
  cursor: pointer;
  transition: border-color 0.18s, transform 0.15s, box-shadow 0.18s;
}

.sc:hover {
  border-color: var(--border2);
  transform: translateY(-1px);
  box-shadow: 0 4px 20px rgba(0,0,0,0.5);
}

.hr {
  transition: background 0.1s;
  cursor: pointer;
}

.hr:hover {
  background: rgba(255,255,255,0.04) !important;
}

.chip {
  display: inline-flex;
  align-items: center;
  font-size: 12px;
  font-family: var(--fn);
  padding: 4px 10px;
  border-radius: 6px;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
}

.slabel {
  font-family: var(--fn);
  font-size: 13px;
  color: var(--t3);
  font-weight: 500;
}

.tck {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  flex-shrink: 0;
  border: 2px solid var(--t4);
  background: transparent;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}

.tck:hover {
  border-color: var(--t2) !important;
  background: rgba(136,136,136,0.12) !important;
}

.xbtn {
  color: transparent;
  transition: color 0.15s;
  background: transparent;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;
  flex-shrink: 0;
}

.xbtn:hover {
  color: #ff4444 !important;
}

.di {
  width: 100%;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px 13px;
  color: var(--t1);
  font-size: 13px;
  font-family: var(--fn);
  transition: border-color .15s;
}

.di:focus {
  outline: none;
  border-color: var(--border2);
}

.di::placeholder {
  color: var(--t4);
}

.di.g:focus {
  border-color: rgba(74,222,128,0.45);
}

::-webkit-scrollbar {
  width: 4px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #333;
  border-radius: 2px;
}

@keyframes fu {
  from { opacity:0; transform:translateY(5px); }
  to { opacity:1; transform:translateY(0); }
}

@keyframes pl {
  0%,100% { opacity:.2; }
  50% { opacity:.4; }
}

.f0 { animation: fu .3s ease both; }
.f1 { animation: fu .3s .06s ease both; }
.f2 { animation: fu .3s .12s ease both; }
.f3 { animation: fu .3s .18s ease both; }
.f4 { animation: fu .3s .24s ease both; }

.sk {
  background: rgba(255,255,255,0.06);
  border-radius: 6px;
  animation: pl 1.8s infinite;
}
`;
// ── helpers ──────────────────────────────────────────────
const greet = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};
const rel = d => {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60)    return "just now";
  if (s < 3600)  return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

const ST = {
  "Todo":        { color: "#888",    bg: "rgba(255,255,255,0.05)", border: "rgba(255,255,255,0.1)"  },
  "In Progress": { color: "#818cf8", bg: "rgba(99,102,241,0.1)",   border: "rgba(99,102,241,0.2)"   },
  "Done":        { color: "#4ade80", bg: "rgba(74,222,128,0.08)",  border: "rgba(74,222,128,0.18)"  },
};
const PD = { High: "#f87171", Medium: "#818cf8", Low: "#555" };
const PA = ["#e8e8e8", "#818cf8", "#4ade80", "#888", "#f87171", "#c084fc"];

const AV_COLORS = [
  ["#818cf8","#a78bfa"], ["#06b6d4","#3b82f6"],
  ["#10b981","#14b8a6"], ["#f59e0b","#f97316"],
];
const avatarGrad = (id = "") => {
  const s = (id || "").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const [a, b] = AV_COLORS[s % AV_COLORS.length];
  return `linear-gradient(135deg,${a},${b})`;
};
const initials = (name = "") =>
  name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";

// ── Avatar atom ───────────────────────────────────────────
const Avatar = ({ name = "", userId = "", avatar = null, size = 24 }) => {
  if (avatar) return (
    <img src={avatar} alt={name}
      style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
  );
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", flexShrink: 0,
      background: avatarGrad(userId),
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.36, fontWeight: 600, color: "#fff",
    }}>
      {initials(name)}
    </div>
  );
};

// ── atoms ─────────────────────────────────────────────────
const Sk = ({ h = 32 }) => <div className="sk" style={{ height: h }} />;
const Skrows = ({ n = 3, h = 32 }) => (
  <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
    {Array.from({ length: n }).map((_, i) => <Sk key={i} h={h} />)}
  </div>
);
const Empty = ({ t }) => (
  <div style={{ padding: "28px 16px", textAlign: "center" }}>
    <span style={{ fontFamily: "var(--fn)", fontSize: 14, color: "var(--t4)" }}>{t}</span>
  </div>
);
const CH = ({ title, href, router }) => (
  <div style={{
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)",
  }}>
    <span className="slabel">{title}</span>
    {href && (
      <button
        onClick={() => router.push(href)}
        style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, opacity: 0.6, transition: "opacity 0.15s" }}
        onMouseEnter={e => e.currentTarget.style.opacity = 1}
        onMouseLeave={e => e.currentTarget.style.opacity = 0.6}
      >
        <span style={{ fontFamily: "var(--fn)", fontSize: 12, color: "var(--t2)" }}>View all</span>
        <ArrowRight size={12} color="#888" />
      </button>
    )}
  </div>
);

// ── main ──────────────────────────────────────────────────
export default function DashboardPage() {
  const { user } = useAuth();
  const router   = useRouter();

  const [stats,      setStats]      = useState({ projects: 0, teams: 0, issues: 0, resolved: 0 });
  const [activity,   setActivity]   = useState([]);
  const [myIssues,   setMyIssues]   = useState([]);
  const [projects,   setProjects]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [todos,      setTodos]      = useState([]);
  const [todoInput,  setTodoInput]  = useState("");
  const [todosLoad,  setTodosLoad]  = useState(true);
  const [addingTodo, setAddingTodo] = useState(false);
  const [joinCode,   setJoinCode]   = useState("");
  const [joiningC,   setJoiningC]   = useState(false);
  const [joinToken,  setJoinToken]  = useState("");
  const [joiningL,   setJoiningL]   = useState(false);

  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = GLOBAL_CSS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  useEffect(() => {
    if (!user?._id) return;
    (async () => {
      try {
        const uid = user._id.toString();
        const [pR, tR] = await Promise.allSettled([api.get("/projects"), api.get("/teams")]);
        const pL = pR.status === "fulfilled" ? pR.value.data : [];
        const tL = tR.status === "fulfilled" ? tR.value.data : [];
        let tot = 0, res = 0, act = [], uis = [];

        for (const p of pL) {
          const [iR, aR] = await Promise.allSettled([
            api.get("/issues/project/" + p._id),
            api.get("/activity/" + p._id),
          ]);
          if (iR.status === "fulfilled") {
            const is = iR.value.data;
            tot += is.length;
            res += is.filter(i => i.status === "Done").length;
            const mine = is.filter(i => {
              const assignedMatch = Array.isArray(i.assignedTo) && i.assignedTo.some(a => {
                const aid = a?._id?.toString() ?? a?.toString();
                return !!aid && aid === uid;
              });
              const createdMatch =
                i.createdBy?._id?.toString() === uid ||
                i.createdBy?.toString() === uid;
              return assignedMatch || createdMatch;
            });
            uis = [...uis, ...mine.map(i => ({ ...i, projectName: p.name }))];
          }
          if (aR.status === "fulfilled") {
            // attach projectId so we can navigate to issue on click
            act = [...act, ...aR.value.data.map(a => ({ ...a, projectId: p._id }))];
          }
        }

        setStats({ projects: pL.length, teams: tL.length, issues: tot, resolved: res });
        setActivity(act.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8));
        setMyIssues(uis.filter(i => i.status !== "Done"));
        setProjects(pL.slice(0, 6));
      } catch (_) {}
      finally { setLoading(false); }
    })();
  }, [user?._id]);

  useEffect(() => {
    api.get("/todos").then(({ data }) => setTodos(data)).catch(() => {}).finally(() => setTodosLoad(false));
  }, []);

  const addTodo = async e => {
    e.preventDefault();
    if (!todoInput.trim() || addingTodo) return;
    setAddingTodo(true);
    try {
      const { data } = await api.post("/todos", { text: todoInput.trim() });
      setTodos(p => [data, ...p]);
      setTodoInput("");
    } catch (_) { toast.error("Failed"); }
    finally { setAddingTodo(false); }
  };

  const toggleTodo = async id => {
    setTodos(p => p.map(t => t._id === id ? { ...t, completed: !t.completed } : t));
    try {
      const { data } = await api.patch("/todos/" + id + "/toggle");
      setTodos(p => p.map(t => t._id === id ? data : t));
    } catch (_) { api.get("/todos").then(({ data }) => setTodos(data)); }
  };

  const delTodo = async id => {
    setTodos(p => p.filter(t => t._id !== id));
    try { await api.delete("/todos/" + id); }
    catch (_) { api.get("/todos").then(({ data }) => setTodos(data)); }
  };

  const joinByCode = async e => {
    e.preventDefault(); setJoiningC(true);
    try {
      const { data } = await api.post("/invite/projects/join/code", { code: joinCode.trim() });
      toast.success("Joined!"); setJoinCode(""); router.push("/projects/" + data.project._id);
    } catch (err) { toast.error(err.response?.data?.message || "Invalid code"); }
    finally { setJoiningC(false); }
  };

  const joinByLink = async e => {
    e.preventDefault(); setJoiningL(true);
    try {
      const tok = joinToken.includes("/") ? joinToken.split("/").pop() : joinToken.trim();
      const { data } = await api.get("/invite/projects/join/link/" + tok);
      toast.success("Joined!"); setJoinToken(""); router.push("/projects/" + data.project._id);
    } catch (err) { toast.error(err.response?.data?.message || "Invalid link"); }
    finally { setJoiningL(false); }
  };

  // navigate to the issue linked in an activity event
  const handleActivityClick = (act) => {
    if (act.issue?._id || act.issueId) {
      router.push("/issues/" + (act.issue?._id ?? act.issueId));
    } else if (act.projectId) {
      router.push("/projects/" + act.projectId);
    }
  };

  const openIss   = stats.issues - stats.resolved;
  const activeTds = todos.filter(t => !t.completed);
  const doneCnt   = todos.filter(t => t.completed).length;
  const prog      = todos.length ? Math.round((doneCnt / todos.length) * 100) : 0;

  return (
    <ProtectedRoute>
      <div className="dr" style={{
        position: "fixed", inset: 0,
        display: "flex", overflow: "hidden",
        background: "#0a0a0a",
        paddingTop: "60px",
      }}>
        <Sidebar />

        <main style={{
          flex: 1, minWidth: 0,
          display: "flex", flexDirection: "column",
          height: "100%", overflow: "hidden",
          background: "#0a0a0a",
        }} className="max-md:!pb-[60px]">

          {/* ── sticky header ── */}
          <div className="f0" style={{
            flexShrink: 0,
            padding: "20px 28px 16px",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            background: "rgba(10,10,10,0.95)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
          }}>
            <h1 style={{ fontSize: 22, fontWeight: 600, color: "#fff", letterSpacing: "-0.02em", fontFamily: "var(--fn)", lineHeight: 1.3 }}>
              {greet()}, {user?.name?.split(" ")[0]}
            </h1>
            <p style={{ marginTop: 6, fontFamily: "var(--fn)", fontSize: 14, color: "var(--t3)" }}>
              {loading ? "Loading..." : <>
                <span style={{ color: "#e5e5e5" }}>{openIss} open</span>
                <span style={{ color: "#525252" }}> · </span>
                <span style={{ color: "#a1a1a1" }}>{stats.projects} projects</span>
                <span style={{ color: "#525252" }}> · </span>
                <span style={{ color: "#a1a1a1" }}>{stats.teams} teams</span>
                <span style={{ color: "#525252" }}> · </span>
                <span style={{ color: "#4ade80" }}>{stats.resolved} resolved</span>
              </>}
            </p>
          </div>

          {/* ── body ── */}
          <div style={{
            flex: 1, minHeight: 0,
            display: "flex", flexDirection: "column",
            padding: "16px 28px",
            gap: 12,
            overflow: "hidden",
            background: "#0a0a0a",
          }}>

            {/* stat strip */}
            <div className="f0 max-md:!grid-cols-2" style={{
              display: "grid", gridTemplateColumns: "repeat(4,1fr)",
              gap: 10, flexShrink: 0,
            }}>
              {[
                { label: "Projects", val: stats.projects, sub: "active",      href: "/projects", dot: "#f5f5f5" },
                { label: "Teams",    val: stats.teams,    sub: "joined",      href: "/teams",    dot: "#737373" },
                { label: "Open",     val: openIss,        sub: "need review", href: "/issues",   dot: "#f87171" },
                { label: "Resolved", val: stats.resolved, sub: "all time",    href: "/issues",   dot: "#4ade80" },
              ].map(({ label, val, sub, href, dot }) => (
                <div key={label} className="sc" onClick={() => router.push(href)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <span className="slabel">{label}</span>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: dot, marginTop: 2, flexShrink: 0 }} />
                  </div>
                  <p style={{ fontSize: 28, fontWeight: 600, color: "#f5f5f5", letterSpacing: "-0.03em", lineHeight: 1, fontFamily: "var(--fn)" }}>
                    {loading ? "—" : val}
                  </p>
                  <span style={{ fontFamily: "var(--fn)", fontSize: 13, color: "var(--t3)", display: "block", marginTop: 8 }}>{sub}</span>
                </div>
              ))}
            </div>

            {/* ── 3-col grid ── */}
            <div style={{
              flex: 1, minHeight: 0,
              display: "grid",
              gridTemplateColumns: "1fr 1fr 220px",
              gridTemplateRows: "1fr 1fr",
              gap: 10,
            }} className="max-md:!flex max-md:!flex-col max-md:!overflow-y-auto">

              {/* COL 1 ROW 1 — My Issues */}
              <div className="dc f1 max-md:!min-h-[300px]" style={{ gridColumn: "1", gridRow: "1", display: "flex", flexDirection: "column", minHeight: 0 }}>
                <CH title="My open issues" href="/issues" router={router} />
                <div style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
                  {loading ? <Skrows n={4} h={36} /> :
                   myIssues.length === 0 ? <Empty t="all caught up" /> :
                   myIssues.map((iss, i) => {
                    const s = ST[iss.status] || ST["Todo"];
                    return (
                      <div key={iss._id} className="hr"
                        onClick={() => router.push("/issues/" + iss._id)}
                        style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 13px", borderBottom: i < myIssues.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                      >
                        <div style={{ width: 5, height: 5, borderRadius: "50%", background: PD[iss.priority] || "#555", flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: 12, color: "#ddd", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontWeight: 400 }}>{iss.title}</p>
                          <span style={{ fontFamily: "var(--mo)", fontSize: 10, color: "#666", display: "block", marginTop: 1 }}>{iss.projectName}</span>
                        </div>
                        <span className="chip" style={{ color: s.color, background: s.bg, border: `1px solid ${s.border}` }}>{iss.status}</span>
                        <ChevronRight size={11} color="#333" />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* COL 1 ROW 2 — Activity — NOW with avatar + clickable */}
              <div className="dc f1 max-md:!min-h-[300px]" style={{ gridColumn: "1", gridRow: "2", display: "flex", flexDirection: "column", minHeight: 0 }}>
                <CH title="Logs" router={router} />
                <div style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
                  {loading ? <Skrows n={3} h={36} /> :
                   activity.length === 0 ? <Empty t="no logs yet" /> :
                   activity.slice(0, 8).map((act, i) => {
                    // pull user from whatever field the API returns
                    const actUser = act.user ?? act.performedBy ?? act.actor ?? null;
                    const userName  = actUser?.name || actUser?.email || "Unknown";
                    const userId    = actUser?._id ?? "";
                    const userAvatar = actUser?.avatar ?? null;
                    const isClickable = !!(act.issue?._id || act.issueId || act.projectId);

                    return (
                      <div
                        key={i}
                        className={isClickable ? "hr" : ""}
                        onClick={isClickable ? () => handleActivityClick(act) : undefined}
                        style={{
                          display: "flex", alignItems: "center", gap: 9,
                          padding: "8px 13px",
                          borderBottom: i < Math.min(activity.length, 8) - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                          cursor: isClickable ? "pointer" : "default",
                        }}
                      >
                        {/* user avatar instead of "note" chip */}
                        <Avatar
                          name={userName}
                          userId={userId}
                          avatar={userAvatar}
                          size={26}
                        />

                        <div style={{ flex: 1, minWidth: 0 }}>
                          {/* name + action description */}
                          <p style={{ fontSize: 11, color: "#bbb", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", lineHeight: 1.5 }}>
                            <span style={{ color: "#ddd", fontWeight: 500 }}>{userName}</span>
                            {" "}
                            <span style={{ color: "#737373" }}>{act.description || act.action || "did something"}</span>
                          </p>
                          <span style={{ fontFamily: "var(--mo)", fontSize: 9, color: "#555", display: "block", marginTop: 2 }}>
                            {rel(act.createdAt)}
                          </span>
                        </div>

                        {isClickable && <ChevronRight size={11} color="#333" style={{ flexShrink: 0 }} />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* COL 2 ROW 1 — Todos */}
              <div className="dc f2 max-md:!min-h-[300px]" style={{ gridColumn: "2", gridRow: "1", display: "flex", flexDirection: "column", minHeight: 0 }}>
                <div style={{ padding: "9px 13px 9px", borderBottom: "1px solid rgba(255,255,255,0.05)", flexShrink: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <span className="slabel">Todos</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {todos.length > 0 && (
                        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                          <div style={{ width: 38, height: 2, background: "rgba(255,255,255,0.07)", borderRadius: 99, overflow: "hidden" }}>
                            <div style={{ height: "100%", width: prog + "%", background: "#818cf8", borderRadius: 99, transition: "width 0.4s" }} />
                          </div>
                          <span style={{ fontFamily: "var(--mo)", fontSize: 10, color: "#818cf8" }}>{prog}%</span>
                        </div>
                      )}
                      <button onClick={() => router.push("/todos")}
                        style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 3, opacity: 0.5, transition: "opacity 0.15s" }}
                        onMouseEnter={e => e.currentTarget.style.opacity = 1}
                        onMouseLeave={e => e.currentTarget.style.opacity = 0.5}
                      >
                        <span style={{ fontFamily: "var(--mo)", fontSize: 9, color: "var(--t2)" }}>all</span>
                        <ArrowRight size={9} color="#666" />
                      </button>
                    </div>
                  </div>
                  <form onSubmit={addTodo} style={{ display: "flex", gap: 6 }}>
                    <input value={todoInput} onChange={e => setTodoInput(e.target.value)}
                      placeholder="Add a todo…" className="di" style={{ flex: 1 }} />
                    <button type="submit" disabled={!todoInput.trim() || addingTodo}
                      style={{ background: todoInput.trim() ? "#6366f1" : "rgba(255,255,255,0.05)", color: todoInput.trim() ? "#fff" : "#555", border: "none", borderRadius: 6, padding: "7px 10px", fontSize: 10, fontFamily: "var(--mo)", cursor: todoInput.trim() ? "pointer" : "default", transition: "all 0.2s", flexShrink: 0, whiteSpace: "nowrap" }}>
                      {addingTodo ? "…" : "+ add"}
                    </button>
                  </form>
                </div>
                <div style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
                  {todosLoad ? <Skrows n={4} h={30} /> :
                   activeTds.length === 0 ? <Empty t={todos.length > 0 ? "all done ✓" : "no todos yet"} /> :
                   activeTds.map((t, i) => (
                    <div key={t._id} className="hr"
                      style={{ display: "flex", alignItems: "center", gap: 9, padding: "8px 13px", borderBottom: i < activeTds.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                    >
                      <button className="tck" onClick={() => toggleTodo(t._id)} />
                      <span style={{ flex: 1, fontSize: 11, fontFamily: "var(--mo)", color: "#bbb", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.text}</span>
                      <button className="xbtn" onClick={() => delTodo(t._id)}>×</button>
                    </div>
                  ))}
                </div>
                {todos.length > 0 && (
                  <div style={{ padding: "6px 13px", borderTop: "1px solid rgba(255,255,255,0.04)", display: "flex", gap: 14, flexShrink: 0 }}>
                    <span style={{ fontFamily: "var(--mo)", fontSize: 10, color: "var(--t3)" }}>
                      <span style={{ color: "#aaa" }}>{activeTds.length}</span> left
                    </span>
                    <span style={{ fontFamily: "var(--mo)", fontSize: 10, color: "var(--t3)" }}>
                      <span style={{ color: "#4ade80" }}>{doneCnt}</span> done
                    </span>
                  </div>
                )}
              </div>

              {/* COL 2 ROW 2 — Projects */}
              <div className="dc f2 max-md:!min-h-[300px]" style={{ gridColumn: "2", gridRow: "2", display: "flex", flexDirection: "column", minHeight: 0 }}>
                <CH title="Projects" href="/projects" router={router} />
                <div style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
                  {loading ? <Skrows n={4} h={34} /> :
                   projects.length === 0 ? <Empty t="no projects yet" /> :
                   projects.map((p, i) => {
                    const acc = PA[i % PA.length];
                    return (
                      <div key={p._id} className="hr"
                        onClick={() => router.push("/projects/" + p._id)}
                        style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 13px", borderBottom: i < projects.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                      >
                        <div style={{ width: 3, height: 20, borderRadius: 2, background: acc, flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: 12, color: "#ddd", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</p>
                          <span style={{ fontFamily: "var(--mo)", fontSize: 10, color: "#666", display: "block", marginTop: 1 }}>{p.members?.length || 0} members</span>
                        </div>
                        <ChevronRight size={11} color="#333" />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* COL 3 — spans both rows */}
              <div style={{
                gridColumn: "3", gridRow: "1/3",
                display: "flex", flexDirection: "column",
                gap: 8, minHeight: 0, overflowY: "auto",
              }}>

                {/* Overview */}
                <div className="dc f3" style={{ flexShrink: 0 }}>
                  <CH title="Overview" router={router} />
                  <div style={{ padding: "11px 14px", display: "flex", flexDirection: "column", gap: 9 }}>
                    {[
                      { label: "open issues", val: openIss,          c: "#f87171" },
                      { label: "resolved",    val: stats.resolved,   c: "#4ade80" },
                      { label: "my todos",    val: activeTds.length, c: "#818cf8" },
                      { label: "projects",    val: stats.projects,   c: "#bbb"    },
                      { label: "teams",       val: stats.teams,      c: "#bbb"    },
                    ].map(({ label, val, c }) => (
                      <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontFamily: "var(--mo)", fontSize: 11, color: "#888" }}>{label}</span>
                        <span style={{ fontFamily: "var(--mo)", fontSize: 13, fontWeight: 600, color: c }}>{loading ? "—" : val}</span>
                      </div>
                    ))}
                    <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "1px 0" }} />
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontFamily: "var(--mo)", fontSize: 11, color: "#888" }}>completion</span>
                      <span style={{ fontFamily: "var(--mo)", fontSize: 13, fontWeight: 600, color: "#bbb" }}>{prog}%</span>
                    </div>
                  </div>
                </div>

                {/* Join via Code */}
                <div className="dc f4" style={{ flexShrink: 0, padding: "13px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#818cf8", flexShrink: 0 }} />
                    <span style={{ fontFamily: "var(--mo)", fontSize: 9, color: "#888", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 500 }}>Join via code</span>
                  </div>
                  <form onSubmit={joinByCode} style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                    <input value={joinCode} onChange={e => setJoinCode(e.target.value)} required
                      placeholder="BF-XXXXXX" className="di" style={{ letterSpacing: "0.08em" }} />
                    <button type="submit" disabled={joiningC}
                      style={{ background: "#6366f1", border: "none", borderRadius: 6, padding: "8px", color: "#fff", fontSize: 11, fontFamily: "var(--mo)", fontWeight: 500, cursor: "pointer", opacity: joiningC ? 0.6 : 1, transition: "opacity 0.2s", letterSpacing: "0.01em" }}
                      onMouseEnter={e => { if (!joiningC) e.currentTarget.style.opacity = "0.85"; }}
                      onMouseLeave={e => { if (!joiningC) e.currentTarget.style.opacity = "1"; }}
                    >
                      {joiningC ? "joining…" : "join project"}
                    </button>
                  </form>
                </div>

                {/* Join via Link */}
                <div className="dc f4" style={{ flexShrink: 0, padding: "13px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#4ade80", flexShrink: 0 }} />
                    <span style={{ fontFamily: "var(--mo)", fontSize: 9, color: "#888", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 500 }}>Join via link</span>
                  </div>
                  <form onSubmit={joinByLink} style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                    <input value={joinToken} onChange={e => setJoinToken(e.target.value)} required
                      placeholder="paste link or token" className="di g" />
                    <button type="submit" disabled={joiningL}
                      style={{ background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.2)", borderRadius: 6, padding: "8px", color: "#4ade80", fontSize: 11, fontFamily: "var(--mo)", fontWeight: 500, cursor: "pointer", opacity: joiningL ? 0.6 : 1, transition: "opacity 0.2s", letterSpacing: "0.01em" }}
                      onMouseEnter={e => { if (!joiningL) e.currentTarget.style.opacity = "0.75"; }}
                      onMouseLeave={e => { if (!joiningL) e.currentTarget.style.opacity = "1"; }}
                    >
                      {joiningL ? "joining…" : "join project"}
                    </button>
                  </form>
                </div>

              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}