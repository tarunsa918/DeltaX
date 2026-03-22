"use client";
import { useEffect, useState, useMemo } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/axios";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Calendar, ExternalLink, X } from "lucide-react";
import toast from "react-hot-toast";

// ─────────────────────────────────────────────────────────
// DESIGN TOKENS — improved for readability
// ─────────────────────────────────────────────────────────
const C = {
  bg:          "#000000",
  surface:     "#000000",
  surfaceHover:"#18181b",
  border:      "rgba(255,255,255,0.08)",
  borderHover: "rgba(255,255,255,0.15)",
  text:        "#f5f5f5",
  textMuted:   "#a1a1a1",
  textDim:     "#525252",
  accent:      "#818cf8",
  accentBg:    "rgba(129,140,248,0.12)",
  accentBorder:"rgba(129,140,248,0.3)",
  fn:          "'Inter', -apple-system, system-ui, sans-serif",
  mo:          "'JetBrains Mono', 'SF Mono', monospace",
};

// Issue pills — muted, consistent
const PILL = {
  normal:  { bg: "rgba(129,140,248,0.12)",  border: "rgba(129,140,248,0.25)",  color: "#a5b4fc" },
  done:    { bg: "rgba(74,222,128,0.1)",    border: "rgba(74,222,128,0.2)",    color: "#86efac" },
  overdue: { bg: "rgba(251,146,60,0.12)",   border: "rgba(251,146,60,0.25)",   color: "#fb923c" },
};

const STATUS_COLOR = {
  "Todo":        "#60a5fa",
  "In Progress": "#fb923c",
  "Done":        "#4ade80",
};

const PRIORITY_COLOR = { High: "#f87171", Medium: "#fb923c", Low: "#a1a1a1" };
const TYPE_ICON      = { Bug: "B", Feature: "F", Improvement: "I", Task: "T" };

const DAYS   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS = ["January","February","March","April","May","June","July",
                "August","September","October","November","December"];

function toKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

// ─────────────────────────────────────────────────────────
// DAY MODAL
// ─────────────────────────────────────────────────────────
function DayModal({ date, issues, onClose, onIssueClick }) {
  if (!date) return null;
  const now = new Date(); now.setHours(0,0,0,0);
  const d   = new Date(date); d.setHours(0,0,0,0);
  const isToday = d.getTime() === now.getTime();

  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", backdropFilter:"blur(6px)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:50, padding:"0 20px" }}>
      <div onClick={e => e.stopPropagation()} style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:20, width:"100%", maxWidth:480, boxShadow:"0 24px 60px rgba(0,0,0,0.7)", overflow:"hidden", fontFamily:C.fn }}>

        <div style={{ padding:"18px 22px", borderBottom:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <p style={{ margin:"0 0 4px", fontSize:13, color:C.textMuted, fontWeight:500 }}>{DAYS[date.getDay()]}</p>
            <h3 style={{ margin:0, fontSize:20, fontWeight:600, color:C.text, letterSpacing:"-0.02em" }}>{date.getDate()} {MONTHS[date.getMonth()]} {date.getFullYear()}</h3>
            {isToday && <span style={{ marginTop:6, display:"inline-block", fontSize:12, color:C.accent, background:C.accentBg, border:`1px solid ${C.accentBorder}`, padding:"3px 10px", borderRadius:12, fontWeight:500 }}>Today</span>}
          </div>
          <button onClick={onClose} style={{ width:34, height:34, borderRadius:"50%", background:C.bg, border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:C.textMuted, transition:"border-color 0.15s" }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding:18, maxHeight:420, overflowY:"auto", display:"flex", flexDirection:"column", gap:10 }}>
          {issues.length === 0 ? (
            <div style={{ textAlign:"center", padding:"36px 0" }}>
              <Calendar size={28} color={C.textDim} style={{ margin:"0 auto 12px", display:"block" }} />
              <p style={{ color:C.textMuted, fontSize:15, margin:0 }}>No issues due this day</p>
            </div>
          ) : issues.map(issue => {
            const t2  = new Date(); t2.setHours(0,0,0,0);
            const due = new Date(issue.dueDate); due.setHours(0,0,0,0);
            const isOverdue = due < t2 && issue.status !== "Done";
            const sColor    = STATUS_COLOR[issue.status] ?? C.textMuted;
            const pColor    = PRIORITY_COLOR[issue.priority] ?? C.textMuted;
            return (
              <div key={issue._id} style={{ background:C.bg, border:`1px solid ${C.border}`, borderRadius:14, padding:"14px 16px" }}>
                <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12, marginBottom:10 }}>
                  <p style={{ margin:0, fontSize:15, fontWeight:500, color:C.text, lineHeight:1.5, flex:1 }}>{issue.title}</p>
                  <button onClick={() => onIssueClick(issue._id)}
                    style={{ display:"flex", alignItems:"center", gap:5, fontSize:13, padding:"6px 12px", borderRadius:8, background:C.accentBg, border:`1px solid ${C.accentBorder}`, color:C.accent, cursor:"pointer", flexShrink:0, fontWeight:500, transition:"filter 0.15s" }}>
                    <ExternalLink size={12} /> View
                  </button>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:12, flexWrap:"wrap" }}>
                  <span style={{ fontSize:13, color:C.textMuted, display:"flex", alignItems:"center", gap:4 }}>
                    <span style={{ width:18, height:18, borderRadius:5, background:"rgba(255,255,255,0.08)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:600, color:C.textMuted }}>{TYPE_ICON[issue.type] || "T"}</span>
                    {issue.type || "Bug"}
                  </span>
                  <span style={{ display:"flex", alignItems:"center", gap:5, fontSize:13, color:sColor }}>
                    <span style={{ width:6, height:6, borderRadius:"50%", background:sColor, flexShrink:0 }} />{issue.status}
                  </span>
                  <span style={{ display:"flex", alignItems:"center", gap:5, fontSize:13, color:C.textMuted }}>
                    <span style={{ width:6, height:6, borderRadius:"50%", background:pColor, flexShrink:0 }} />{issue.priority}
                  </span>
                  {isOverdue && <span style={{ fontSize:12, color:"#fb923c", background:"rgba(251,146,60,0.1)", border:"1px solid rgba(251,146,60,0.25)", padding:"3px 10px", borderRadius:10, fontWeight:500 }}>Overdue</span>}
                  {issue.project?.name && <span style={{ fontSize:13, color:C.textDim }}>in {issue.project.name}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────
export default function CalendarPage() {
  const router   = useRouter();
  const today    = new Date();
  const todayKey = toKey(today);

  const [issues,      setIssues]      = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(null);
  const [filter,      setFilter]      = useState("all");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/issues/all");
        setIssues(data.filter(i => i.dueDate));
      } catch {
        try {
          const { data: projects } = await api.get("/projects");
          const results = await Promise.all(projects.map(p => api.get(`/issues/project/${p._id}`)));
          setIssues(results.flatMap(r => r.data).filter(i => i.dueDate));
        } catch { toast.error("Failed to load issues"); }
      } finally { setLoading(false); }
    };
    load();
  }, []);

  const { calDays, month, year } = useMemo(() => {
    const mo   = currentDate.getMonth();
    const yr   = currentDate.getFullYear();
    const first = new Date(yr, mo, 1).getDay();
    const total = new Date(yr, mo + 1, 0).getDate();
    const days  = [];
    for (let i = 0; i < first; i++) days.push(null);
    for (let d = 1; d <= total; d++) days.push(new Date(yr, mo, d));
    while (days.length % 7 !== 0) days.push(null);
    return { calDays: days, month: mo, year: yr };
  }, [currentDate]);

  const issueMap = useMemo(() => {
    const map = {};
    issues.forEach(issue => {
      const key = toKey(new Date(issue.dueDate));
      if (!map[key]) map[key] = [];
      map[key].push(issue);
    });
    return map;
  }, [issues]);

  const stats = useMemo(() => {
    const t    = new Date(); t.setHours(0,0,0,0);
    const week = new Date(t); week.setDate(week.getDate() + 7);
    const m    = issues.filter(i => { const d = new Date(i.dueDate); return d.getMonth() === month && d.getFullYear() === year; });
    return {
      total:   m.length,
      overdue: m.filter(i => { const d = new Date(i.dueDate); d.setHours(0,0,0,0); return d < t && i.status !== "Done"; }).length,
      dueSoon: m.filter(i => { const d = new Date(i.dueDate); d.setHours(0,0,0,0); return d >= t && d <= week && i.status !== "Done"; }).length,
      done:    m.filter(i => i.status === "Done").length,
    };
  }, [issues, month, year]);

  const applyFilter = (list) => {
    const t    = new Date(); t.setHours(0,0,0,0);
    const week = new Date(t); week.setDate(week.getDate() + 7);
    if (filter === "pending") return list.filter(i => i.status !== "Done");
    if (filter === "overdue") return list.filter(i => { const d = new Date(i.dueDate); d.setHours(0,0,0,0); return d < t && i.status !== "Done"; });
    if (filter === "done")    return list.filter(i => i.status === "Done");
    return list;
  };

  const STAT_PILLS = [
    { label:"Total",   value:stats.total,   color:C.text    },
    { label:"Overdue", value:stats.overdue, color:"#d97706" },
    { label:"Due 7d",  value:stats.dueSoon, color:C.accent  },
    { label:"Done",    value:stats.done,    color:"#34d399" },
  ];

  const FILTERS = [
    { key:"all",     label:"All"     },
    { key:"pending", label:"Pending" },
    { key:"overdue", label:"Overdue" },
    { key:"done",    label:"Done"    },
  ];

  return (
    <ProtectedRoute>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
      <div style={{ position:"fixed", inset:0, paddingTop:60, display:"flex", overflow:"hidden", background:C.bg, color:C.text, fontFamily:C.fn }}>
        <Sidebar />
        <main style={{ flex:1, minWidth:0, display:"flex", flexDirection:"column", height:"100%", overflow:"hidden" }}>

          {/* Topbar */}
          <div style={{ flexShrink:0, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"16px 24px", borderBottom:`1px solid ${C.border}`, gap:16, flexWrap:"wrap" }} className="max-md:!flex-col max-md:!items-stretch max-md:!gap-4 max-md:!px-4 max-md:!py-3">

            {/* Left */}
            <div style={{ display:"flex", alignItems:"center", gap:16 }} className="max-md:!flex-col max-md:!items-start max-md:!w-full max-md:!gap-3">
              <div className="max-md:!flex max-md:!justify-between max-md:!w-full max-md:!items-center">
                 <h1 style={{ margin:0, fontSize:20, fontWeight:600, color:C.text, display:"flex", alignItems:"center", gap:10, letterSpacing:"-0.02em" }}>
                   <Calendar size={18} color={C.accent} /> Calendar
                 </h1>
              </div>

              <div style={{ display:"flex", gap:6 }} className="max-md:!w-full max-md:!grid max-md:!grid-cols-2">
                {STAT_PILLS.map(s => (
                  <div key={s.label} style={{ display:"flex", alignItems:"center", gap:6, background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:"6px 12px" }} className="max-md:!flex-col max-md:!items-start max-md:!gap-1 max-md:!p-3 max-md:!justify-center">
                    <span style={{ fontSize:15, fontWeight:600, color:s.color, fontFamily:C.mo }} className="max-md:!text-[18px]">{s.value}</span>
                    <span style={{ fontSize:13, color:C.textMuted }} className="max-md:!text-[12px]">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right */}
            <div style={{ display:"flex", alignItems:"center", gap:8 }} className="max-md:!flex-col max-md:!items-stretch max-md:!w-full max-md:!gap-3">
              <div style={{ display:"flex", gap:2, background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:4 }} className="max-md:!justify-between max-md:!overflow-x-auto custom-scrollbar">
                {FILTERS.map(f => (
                  <button key={f.key} onClick={() => setFilter(f.key)}
                    style={{ padding:"7px 14px", borderRadius:8, border:"none", fontSize:13, fontWeight:500, cursor:"pointer", transition:"all .15s", background:filter === f.key ? C.accent : "transparent", color:filter === f.key ? "#fff" : C.textMuted }}
                    className="max-md:!px-3 max-md:!py-1.5 max-md:!text-[12px]"
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              
              <div style={{ display:"flex", alignItems:"center", gap:8 }} className="max-md:!justify-between max-md:!bg-[#111111] max-md:!border max-md:!border-[rgba(255,255,255,0.06)] max-md:!rounded-xl max-md:!p-1 max-md:!gap-2">
                <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                  style={{ width:36, height:36, borderRadius:10, background:C.surface, border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:C.textMuted, transition:"border-color 0.15s" }}
                  className="max-md:!border-none max-md:!bg-transparent"
                  onMouseEnter={e => e.currentTarget.style.borderColor = C.borderHover}
                  onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
                  <ChevronLeft size={16} />
                </button>
                <span style={{ fontSize:16, fontWeight:600, color:C.text, minWidth:150, textAlign:"center" }} className="max-md:!min-w-0 max-md:!flex-1 max-md:!text-[14px]">
                  {MONTHS[month]} {year}
                </span>
                <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                  style={{ width:36, height:36, borderRadius:10, background:C.surface, border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:C.textMuted, transition:"border-color 0.15s" }}
                  className="max-md:!border-none max-md:!bg-transparent"
                  onMouseEnter={e => e.currentTarget.style.borderColor = C.borderHover}
                  onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
                  <ChevronRight size={16} />
                </button>
                <button onClick={() => setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1))}
                  style={{ padding:"8px 14px", borderRadius:10, background:C.surface, border:`1px solid ${C.border}`, fontSize:14, fontWeight:500, color:C.textMuted, cursor:"pointer", transition:"border-color 0.15s" }}
                  className="max-md:hidden"
                  onMouseEnter={e => e.currentTarget.style.borderColor = C.borderHover}
                  onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
                  Today
                </button>
              </div>
            </div>
          </div>

          {/* Grid */}
          <div style={{ flex:1, minHeight:0, display:"flex", flexDirection:"column", padding:"12px 16px", overflow:"hidden" }}>

            {/* Day labels */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", marginBottom:4, flexShrink:0 }}>
              {DAYS.map(d => (
                <div key={d} style={{ textAlign:"center", fontSize:12, fontWeight:500, color:C.textDim, padding:"4px 0" }}>{d}</div>
              ))}
            </div>

            {loading ? (
              <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center" }}>
                <span style={{ width:32, height:32, border:`3px solid ${C.accent}`, borderTopColor:"transparent", borderRadius:"50%", animation:"spin .8s linear infinite", display:"inline-block" }} />
              </div>
            ) : (
              <>
                <div style={{ flex:1, display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4, gridAutoRows:"1fr", overflow:"hidden" }}>
                  {calDays.map((date, idx) => {
                    if (!date) return <div key={`e-${idx}`} style={{ borderRadius:8, background:"rgba(255,255,255,0.02)", border:"1px solid transparent" }} />;

                    const key        = toKey(date);
                    const raw        = issueMap[key] || [];
                    const dayIssues  = applyFilter(raw);
                    const isToday    = key === todayKey;
                    const t          = new Date(); t.setHours(0,0,0,0);
                    const hasOverdue = dayIssues.some(i => { const d = new Date(i.dueDate); d.setHours(0,0,0,0); return d < t && i.status !== "Done"; });
                    const hasIssues  = dayIssues.length > 0;
                    const isPast     = date < today && !isToday;

                    const bColor = isToday    ? C.accentBorder
                                 : hasOverdue ? "rgba(251,146,60,0.25)"
                                 : hasIssues  ? C.border
                                 :              "rgba(255,255,255,0.05)";
                    const bBg    = isToday    ? C.accentBg
                                 : hasOverdue ? "rgba(251,146,60,0.06)"
                                 : hasIssues  ? C.surface
                                 :              "rgba(255,255,255,0.02)";

                    return (
                      <div key={key} onClick={() => setSelectedDay(date)}
                        className="max-md:!overflow-visible max-md:!p-0.5 max-md:!items-center max-md:!justify-center max-md:!min-h-[48px] max-md:!aspect-square"
                        style={{ borderRadius:8, border:`1px solid ${bColor}`, background:bBg, padding:"6px", cursor:"pointer", display:"flex", flexDirection:"column", overflow:"hidden", transition:"border-color .15s", minHeight:0 }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = isToday ? C.accentBorder : C.borderHover}
                        onMouseLeave={e => e.currentTarget.style.borderColor = bColor}>

                        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:4, flexShrink:0 }} className="max-md:!flex-col max-md:!justify-center max-md:!mb-0 max-md:!w-full max-md:!h-full max-md:!relative">
                          <span style={{ fontSize:13, fontWeight:600, width:24, height:24, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", background:isToday ? C.accent : "transparent", color:isToday ? "#fff" : isPast ? C.textDim : C.text, flexShrink:0 }} className="max-md:!text-[15px] max-md:!w-7 max-md:!h-7">
                            {date.getDate()}
                          </span>
                          {dayIssues.length > 0 && (
                            <span style={{ fontSize:10, fontWeight:600, color:hasOverdue ? "#fb923c" : C.accent, background:hasOverdue ? "rgba(251,146,60,0.12)" : C.accentBg, padding:"1px 6px", borderRadius:8, fontFamily:C.mo }} className="max-md:!absolute max-md:!bottom-[-6px] max-md:!px-[4px] max-md:!py-[1px] max-md:!text-[9px] max-md:!border max-md:!border-[rgba(0,0,0,0.8)] max-md:!shadow-sm scrollbar-hide">
                              {dayIssues.length}
                            </span>
                          )}
                        </div>

                        <div style={{ display:"flex", flexDirection:"column", gap:2, flex:1, overflow:"hidden", minHeight:0 }} className="max-md:!hidden">
                          {dayIssues.slice(0, 2).map(issue => {
                            const t2  = new Date(); t2.setHours(0,0,0,0);
                            const dd  = new Date(issue.dueDate); dd.setHours(0,0,0,0);
                            const over = dd < t2 && issue.status !== "Done";
                            const done = issue.status === "Done";
                            const pill = over ? PILL.overdue : done ? PILL.done : PILL.normal;
                            return (
                              <button key={issue._id}
                                onClick={e => { e.stopPropagation(); router.push(`/issues/${issue._id}`); }}
                                title={issue.title}
                                style={{ width:"100%", textAlign:"left", padding:"3px 6px", borderRadius:6, fontSize:11, fontWeight:500, background:pill.bg, border:`1px solid ${pill.border}`, color:pill.color, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", cursor:"pointer", transition:"filter .15s", lineHeight:1.3, flexShrink:0 }}
                                onMouseEnter={e => e.currentTarget.style.filter = "brightness(1.15)"}
                                onMouseLeave={e => e.currentTarget.style.filter = "none"}>
                                <span style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", width:14, height:14, borderRadius:3, background:"rgba(255,255,255,0.1)", fontSize:8, fontWeight:600, marginRight:4 }}>{TYPE_ICON[issue.type] || "T"}</span>
                                {issue.title}
                              </button>
                            );
                          })}
                          {dayIssues.length > 2 && (
                            <p style={{ margin:0, fontSize:10, color:C.textMuted, paddingLeft:2 }}>+{dayIssues.length - 2} more</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Legend */}
                <div style={{ display:"flex", alignItems:"center", gap:16, marginTop:8, paddingTop:8, borderTop:`1px solid ${C.border}`, flexShrink:0 }}>
                  {[
                    { border:C.accentBorder,          bg:C.accentBg,               label:"Today"       },
                    { border:"rgba(251,146,60,0.25)", bg:"rgba(251,146,60,0.06)",  label:"Overdue" },
                    { border:C.border,                bg:C.surface,                label:"Issues"  },
                  ].map(l => (
                    <div key={l.label} style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <span style={{ width:12, height:12, borderRadius:4, background:l.bg, border:`1px solid ${l.border}` }} />
                      <span style={{ fontSize:11, color:C.textMuted }}>{l.label}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      {selectedDay && (
        <DayModal
          date={selectedDay}
          issues={applyFilter(issueMap[toKey(selectedDay)] || [])}
          onClose={() => setSelectedDay(null)}
          onIssueClick={id => { setSelectedDay(null); router.push(`/issues/${id}`); }}
        />
      )}
    </ProtectedRoute>
  );
}
2