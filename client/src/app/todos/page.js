"use client";
import { useState, useEffect, useRef } from "react";
import axios from "@/lib/axios";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";

const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:   #000000;
    --card: #111113;
    --b:    rgba(255,255,255,0.08);
    --bhi:  rgba(255,255,255,0.14);
    --t1:   #f5f5f5;
    --t2:   #d4d4d4;
    --t3:   #a1a1a1;
    --t4:   #737373;
    --ind:  #818cf8;
    --red:  #f87171;
    --grn:  #4ade80;
    --fn:   'Inter', -apple-system, system-ui, sans-serif;
    --mo:   'JetBrains Mono', 'SF Mono', monospace;
  }

  .td { background: var(--bg) !important; color: var(--t1); font-family: var(--fn); -webkit-font-smoothing: antialiased; line-height: 1.5; }

  .td aside, .td nav,
  .td [class*="side"], .td [class*="Side"], .td [class*="Sidebar"] {
    background: var(--bg) !important;
    border-right: 1px solid var(--b) !important;
  }

  /* todo list card */
  .tcard {
    background: var(--card);
    border: 1px solid var(--b);
    border-radius: 12px;
    overflow: hidden;
    transition: border-color 0.15s;
  }

  /* filter tab */
  .ftab {
    display: flex; align-items: center; gap: 8px;
    padding: 8px 14px;
    border-radius: 8px; border: 1px solid transparent;
    font-family: var(--fn); font-size: 13px; font-weight: 500;
    color: var(--t3); background: transparent;
    cursor: pointer; transition: all 0.15s;
  }
  .ftab:hover { color: var(--t2); border-color: var(--b); }
  .ftab.active {
    color: #a5b4fc;
    background: rgba(129,140,248,0.1);
    border-color: rgba(129,140,248,0.25);
  }

  /* count badge */
  .fbadge {
    font-family: var(--mo); font-size: 11px;
    background: rgba(255,255,255,0.08);
    color: var(--t3); padding: 2px 8px;
    border-radius: 12px; font-weight: 500;
  }
  .ftab.active .fbadge { background: rgba(129,140,248,0.2); color: #a5b4fc; }

  /* todo row */
  .trow {
    display: flex; align-items: center; gap: 14px;
    padding: 14px 18px;
    transition: background 0.1s; cursor: default;
  }
  .trow:hover { background: rgba(255,255,255,0.03) !important; }
  .trow:hover .tdel { opacity: 1 !important; }

  /* checkbox */
  .tck {
    width: 18px; height: 18px; border-radius: 5px; flex-shrink: 0;
    border: 2px solid var(--t4); background: transparent;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    transition: border-color 0.15s, background 0.15s;
  }
  .tck:hover { border-color: var(--ind) !important; background: rgba(129,140,248,0.12) !important; }
  .tck.done { background: var(--ind); border-color: var(--ind); }

  /* delete btn */
  .tdel {
    opacity: 0; background: transparent; border: none;
    cursor: pointer; color: var(--t4); font-size: 18px;
    line-height: 1; padding: 4px; flex-shrink: 0;
    transition: opacity 0.15s, color 0.15s;
  }
  .tdel:hover { color: var(--red) !important; }

  /* input */
  .di {
    background: rgba(255,255,255,0.05);
    border: 1px solid var(--b); border-radius: 10px;
    padding: 12px 16px; color: var(--t1);
    font-size: 15px; font-family: var(--fn);
    transition: border-color 0.15s, background 0.15s; outline: none; width: 100%;
  }
  .di:focus { border-color: rgba(129,140,248,0.5); background: rgba(255,255,255,0.06); }
  .di::placeholder { color: var(--t4); }

  /* progress bar */
  .pbar {
    height: 3px; background: rgba(255,255,255,0.08);
    border-radius: 99px; overflow: hidden;
  }
  .pbar-fill {
    height: 100%; background: linear-gradient(90deg, #818cf8, #a5b4fc);
    border-radius: 99px; transition: width 0.4s ease;
  }

  /* skeleton */
  @keyframes pl { 0%,100%{opacity:.15} 50%{opacity:.3} }
  .sk { background: rgba(255,255,255,0.06); border-radius: 6px; animation: pl 1.8s infinite; }

  /* fade */
  @keyframes fu { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }
  .f0{animation:fu .3s ease both}
  .f1{animation:fu .3s .06s ease both}
  .f2{animation:fu .3s .12s ease both}

  /* scrollbar */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
`;

export default function TodoPage() {
  const [todos,   setTodos]   = useState([]);
  const [input,   setInput]   = useState("");
  const [loading, setLoading] = useState(true);
  const [adding,  setAdding]  = useState(false);
  const [filter,  setFilter]  = useState("all");
  const inputRef = useRef(null);

  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = GLOBAL_CSS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  useEffect(() => { fetchTodos(); }, []);

  const fetchTodos = async () => {
    try {
      const { data } = await axios.get("/todos");
      setTodos(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleAdd = async e => {
    e.preventDefault();
    if (!input.trim() || adding) return;
    setAdding(true);
    try {
      const { data } = await axios.post("/todos", { text: input.trim() });
      setTodos([data, ...todos]);
      setInput("");
      inputRef.current?.focus();
    } catch (err) { console.error(err); }
    finally { setAdding(false); }
  };

  const handleToggle = async id => {
    setTodos(todos.map(t => t._id === id ? { ...t, completed: !t.completed } : t));
    try {
      const { data } = await axios.patch(`/todos/${id}/toggle`);
      setTodos(prev => prev.map(t => t._id === id ? data : t));
    } catch { setTodos(todos); }
  };

  const handleDelete = async id => {
    setTodos(todos.filter(t => t._id !== id));
    try { await axios.delete(`/todos/${id}`); }
    catch { fetchTodos(); }
  };

  const clearDone = async () => {
    const done = todos.filter(t => t.completed);
    setTodos(todos.filter(t => !t.completed));
    await Promise.allSettled(done.map(t => axios.delete(`/todos/${t._id}`)));
  };

  const filtered    = todos.filter(t => filter === "active" ? !t.completed : filter === "done" ? t.completed : true);
  const doneCount   = todos.filter(t => t.completed).length;
  const activeCount = todos.filter(t => !t.completed).length;
  const progress    = todos.length ? Math.round((doneCount / todos.length) * 100) : 0;

  return (
    <ProtectedRoute>
      {/* fixed inset — same as dashboard, taskbar-safe */}
      <div className="td" style={{ position: "fixed", inset: 0, display: "flex", overflow: "hidden", background: "#0a0a0a", paddingTop: "60px" }}>
        <Sidebar />

        <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }} className="max-md:!pb-[60px]">

          {/* ── sticky header ── */}
          <div className="f0" style={{
            flexShrink: 0, padding: "24px 32px 20px",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            background: "#000000",
            backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
          }}>
            <h1 style={{ fontSize: 22, fontWeight: 600, color: "#fff", letterSpacing: "-0.02em", fontFamily: "var(--fn)", lineHeight: 1.3 }}>
              My Todos
            </h1>
            <p style={{ marginTop: 6, fontFamily: "var(--fn)", fontSize: 14, color: "var(--t3)" }}>
              Private to you · no one else can see these
            </p>
          </div>

          {/* ── scrollable body ── */}
          <div style={{ flex: 1, overflowY: "auto", padding: "24px 32px 32px" }}>

            {/* ── progress strip ── */}
            {todos.length > 0 && (
              <div className="f0" style={{
                background: "#111113", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 14, padding: "18px 22px", marginBottom: 20,
                display: "flex", alignItems: "center", gap: 20,
              }}>
                {/* ring */}
                <div style={{ position: "relative", width: 56, height: 56, flexShrink: 0 }}>
                  <svg width="56" height="56" style={{ transform: "rotate(-90deg)" }}>
                    <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
                    <circle cx="28" cy="28" r="22" fill="none"
                      stroke="#818cf8" strokeWidth="4"
                      strokeDasharray={`${2 * Math.PI * 22}`}
                      strokeDashoffset={`${2 * Math.PI * 22 * (1 - progress / 100)}`}
                      strokeLinecap="round"
                      style={{ transition: "stroke-dashoffset 0.4s ease" }}
                    />
                  </svg>
                  <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--mo)", fontSize: 13, fontWeight: 600, color: "#e5e5e5" }}>
                    {progress}%
                  </span>
                </div>

                {/* stats + bar */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 20, marginBottom: 12 }}>
                    <span style={{ fontFamily: "var(--fn)", fontSize: 14, color: "var(--t2)" }}>
                      <span style={{ color: "#4ade80", fontWeight: 600 }}>{doneCount}</span> done
                    </span>
                    <span style={{ fontFamily: "var(--fn)", fontSize: 14, color: "var(--t2)" }}>
                      <span style={{ color: "#a5b4fc", fontWeight: 600 }}>{activeCount}</span> remaining
                    </span>
                    <span style={{ fontFamily: "var(--fn)", fontSize: 14, color: "var(--t2)" }}>
                      <span style={{ color: "#d4d4d4", fontWeight: 600 }}>{todos.length}</span> total
                    </span>
                  </div>
                  <div className="pbar">
                    <div className="pbar-fill" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              </div>
            )}

            {/* ── add input ── */}
            <form className="f1" onSubmit={handleAdd} style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Add a new todo..."
                  className="di"
                  style={{ flex: 1 }}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || adding}
                  style={{
                    background: input.trim() ? "#818cf8" : "rgba(255,255,255,0.05)",
                    color: input.trim() ? "#fff" : "#666",
                    border: "none", borderRadius: 10,
                    padding: "12px 20px", fontSize: 14,
                    fontFamily: "var(--fn)", fontWeight: 500,
                    cursor: input.trim() ? "pointer" : "default",
                    transition: "all 0.2s", flexShrink: 0, whiteSpace: "nowrap",
                  }}
                >
                  {adding ? "..." : "Add"}
                </button>
              </div>
            </form>

            {/* ── filter tabs ── */}
            <div className="f1" style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
              {[["all", "All", todos.length], ["active", "Active", activeCount], ["done", "Done", doneCount]].map(([val, label, count]) => (
                <button key={val} className={`ftab${filter === val ? " active" : ""}`} onClick={() => setFilter(val)}>
                  {label}
                  <span className="fbadge">{count}</span>
                </button>
              ))}

              {/* clear done — right aligned */}
              {doneCount > 0 && (
                <button
                  onClick={clearDone}
                  style={{
                    marginLeft: "auto",
                    background: "transparent", border: "1px solid rgba(248,113,113,0.2)",
                    color: "#f87171", borderRadius: 8,
                    padding: "8px 14px", fontSize: 13,
                    fontFamily: "var(--fn)", fontWeight: 500, cursor: "pointer",
                    transition: "background 0.15s, border-color 0.15s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(248,113,113,0.08)"; e.currentTarget.style.borderColor = "rgba(248,113,113,0.35)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(248,113,113,0.2)"; }}
                >
                  Clear {doneCount} done
                </button>
              )}
            </div>

            {/* ── list ── */}
            {loading ? (
              <div className="tcard f2" style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
                {[70, 55, 80, 60].map((w, i) => (
                  <div key={i} className="sk" style={{ height: 18, width: `${w}%` }} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="f2" style={{
                background: "#111113", border: "1px dashed rgba(255,255,255,0.1)",
                borderRadius: 14, padding: "48px 24px", textAlign: "center",
              }}>
                <span style={{ fontFamily: "var(--fn)", fontSize: 15, color: "#737373" }}>
                  {filter === "done"   ? "Nothing completed yet" :
                   filter === "active" ? "All caught up!" :
                   "No todos yet — add one above"}
                </span>
              </div>
            ) : (
              <div className="tcard f2">
                {filtered.map((todo, i) => (
                  <TodoRow
                    key={todo._id}
                    todo={todo}
                    isLast={i === filtered.length - 1}
                    onToggle={() => handleToggle(todo._id)}
                    onDelete={() => handleDelete(todo._id)}
                  />
                ))}
              </div>
            )}

          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}

// ── row ────────────────────────────────────────────────────
function TodoRow({ todo, isLast, onToggle, onDelete }) {
  return (
    <div className="trow" style={{ borderBottom: isLast ? "none" : "1px solid rgba(255,255,255,0.06)" }}>

      {/* checkbox */}
      <button className={`tck${todo.completed ? " done" : ""}`} onClick={onToggle}>
        {todo.completed && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4L3.5 6.5L9 1" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      {/* text */}
      <span style={{
        flex: 1,
        fontSize: 15, fontFamily: "var(--fn)",
        color: todo.completed ? "#666" : "#e5e5e5",
        textDecoration: todo.completed ? "line-through" : "none",
        textDecorationColor: todo.completed ? "#555" : "transparent",
        transition: "color 0.2s",
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        lineHeight: 1.4,
      }}>
        {todo.text}
      </span>

      {/* date */}
      <span style={{ fontFamily: "var(--fn)", fontSize: 13, color: "#737373", flexShrink: 0 }}>
        {new Date(todo.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
      </span>

      {/* delete */}
      <button className="tdel" onClick={onDelete} title="Delete">×</button>
    </div>
  );
}
