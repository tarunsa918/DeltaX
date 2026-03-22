"use client";
import { useEffect, useState, useRef } from "react";
import { use } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import {
  Plus, Bug, Link2, Copy, Hash, Users, X, AlertTriangle, Shield,
  List, LayoutGrid, Calendar, Github, ExternalLink, RefreshCw,
  Unlink, ChevronDown, ArrowLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

/* ─── Design tokens ────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:      #000000;
    --surface: #0c0c0c;
    --raised:  #111111;
    --border:  rgba(255,255,255,0.06);
    --border2: rgba(255,255,255,0.11);
    --t1:      #f0f0f0;
    --t2:      #b0b0b0;
    --t3:      #6b6b6b;
    --t4:      #252525;
    --fn:      'Geist', sans-serif;
    --mo:      'Geist Mono', monospace;
  }

  button { cursor: pointer; }
  button:disabled { cursor: default; }

  /* sidebar override */
  aside, nav, [class*="sidebar"], [class*="Sidebar"] {
    background: #000000 !important;
    border-right: 1px solid rgba(255,255,255,0.06) !important;
  }

  .dr { background: #000000 !important; color: #f0f0f0; font-family: 'Geist', sans-serif; -webkit-font-smoothing: antialiased; }

  ::-webkit-scrollbar { width: 2px; height: 2px; }
  ::-webkit-scrollbar-thumb { background: #1a1a1a; border-radius: 2px; }

  /* ── Issue card ── */
  .ic {
    background: transparent;
    border: 1px solid var(--border);
    border-radius: 9px;
    cursor: pointer;
    position: relative;
    transition: border-color .18s, background .18s;
  }
  .ic::before {
    content: '';
    position: absolute; inset: 0;
    background: var(--raised);
    opacity: 0; border-radius: 9px;
    transition: opacity .18s;
  }
  .ic:hover { border-color: var(--border2); }
  .ic:hover::before { opacity: 1; }
  .ic-inner { position: relative; z-index: 1; }
  .ic.dr-dragging { border-color: rgba(255,255,255,0.2) !important; box-shadow: 0 18px 44px rgba(0,0,0,0.7) !important; transform: rotate(.8deg) scale(1.03) !important; }

  /* ── Column header ── */
  .col-hdr {
    display: flex; align-items: center; gap: 8px;
    padding: 7px 11px; border-radius: 7px;
    background: transparent;
    border: 1px solid var(--border);
    margin-bottom: 10px;
    font-size: 11.5px; font-weight: 500;
    font-family: var(--fn); color: var(--t2);
  }

  /* ── Badge ── */
  .bdg {
    display: inline-flex; align-items: center; gap: 3px;
    font-size: 9.5px; font-family: var(--mo); font-weight: 500;
    padding: 2px 6px; border-radius: 4px; white-space: nowrap;
    border: 1px solid transparent;
  }

  /* ── Inputs ── */
  .di {
    width: 100%;
    background: transparent;
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 9px 12px; color: var(--t1); font-size: 13px;
    font-family: var(--fn); transition: border-color .15s;
  }
  .di:focus { outline: none; border-color: rgba(255,255,255,0.22); }
  .di::placeholder { color: var(--t3); }
  textarea.di { resize: vertical; min-height: 82px; line-height: 1.65; }
  select.di { appearance: none; cursor: pointer; }
  select.di option { background: #000000; color: #f0f0f0; padding: 8px; }

  /* ── Type toggle ── */
  .type-btn {
    flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px;
    padding: 11px 6px; border-radius: 8px;
    border: 1px solid var(--border);
    background: transparent; cursor: pointer; transition: all .15s;
    font-size: 10.5px; font-family: var(--fn); font-weight: 500; color: var(--t3);
  }
  .type-btn:hover:not(.type-active) { border-color: var(--border2); color: var(--t2); background: var(--raised); }

  /* ── View toggle ── */
  .vtog { display: flex; background: transparent; border: 1px solid var(--border); border-radius: 8px; padding: 2px; gap: 2px; }
  .vtog-btn {
    display: flex; align-items: center; gap: 5px;
    padding: 5px 11px; border-radius: 6px; border: none;
    font-size: 11.5px; font-family: var(--fn); font-weight: 500;
    cursor: pointer; transition: all .15s;
  }

  /* ── Panel ── */
  .panel {
    background: transparent;
    border: 1px solid var(--border);
    border-radius: 10px; overflow: hidden;
  }
  .panel-hdr {
    padding: 14px 16px 12px;
    border-bottom: 1px solid var(--border);
  }

  /* ── Member row ── */
  .mrow { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 8px; transition: background .12s; }
  .mrow:hover { background: var(--raised); }

  /* ── Drop zone ── */
  .drop-zone { border-radius: 8px; padding: 4px; min-height: 60px; transition: background .15s; }
  .drop-over { background: rgba(255,255,255,0.02) !important; border: 1px dashed rgba(255,255,255,0.1) !important; }

  /* ── Mode toggle ── */
  .mtog { display: flex; background: transparent; border: 1px solid var(--border); border-radius: 8px; padding: 2px; gap: 2px; }
  .mtog-btn { flex: 1; padding: 7px; border-radius: 6px; border: none; font-size: 11.5px; font-family: var(--fn); font-weight: 500; cursor: pointer; transition: all .15s; }

  /* ── Back button ── */
  .back-btn {
    display: flex; align-items: center; gap: 6px;
    background: transparent; border: 1px solid var(--border);
    border-radius: 7px; padding: 5px 10px; color: var(--t3);
    font-size: 11.5px; font-family: var(--fn); cursor: pointer; transition: all .15s;
  }
  .back-btn:hover { color: var(--t1); border-color: var(--border2); }

  /* ── Skeleton ── */
  @keyframes pl { 0%,100%{opacity:.04} 50%{opacity:.09} }
  .sk { background: rgba(255,255,255,0.05); border-radius: 9px; animation: pl 2.2s infinite; }

  /* ── Animations ── */
  @keyframes fu { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
  .f0{animation:fu .32s ease both} .f1{animation:fu .32s .07s ease both} .f2{animation:fu .32s .14s ease both}

  /* ── Modal overlay ── */
  .mo-ov {
    position: fixed; inset: 0;
    background: rgba(0,0,0,0.9);
    backdrop-filter: blur(14px);
    display: flex; align-items: center; justify-content: center;
    z-index: 100; padding: 20px;
    animation: fu .16s ease both;
  }

  /* ── Field label ── */
  .field-label {
    display: block; font-family: var(--mo); font-size: 9.5px; color: var(--t3);
    text-transform: uppercase; letter-spacing: 0.09em; margin-bottom: 8px; font-weight: 500;
  }

  /* ── Close btn ── */
  .close-btn {
    background: transparent; border: 1px solid var(--border);
    cursor: pointer; color: var(--t3); padding: 5px; border-radius: 6px;
    display: flex; transition: border-color .15s, color .15s;
  }
  .close-btn:hover { color: var(--t1); border-color: var(--border2); }

  /* ── V divider ── */
  .v-div { width: 1px; height: 18px; background: var(--border); flex-shrink: 0; }

  /* ── Stat strip ── */
  .stat-strip {
    display: flex; align-items: center;
    background: transparent; border: 1px solid var(--border); border-radius: 8px; overflow: hidden;
  }
  .stat-cell {
    display: flex; align-items: center; gap: 5px;
    padding: 5px 11px;
  }

  /* ── GH btn ── */
  .gh-connected {
    display: flex; align-items: center; gap: 6px;
    background: transparent; border: 1px solid rgba(255,255,255,0.1);
    border-radius: 8px; padding: 6px 11px; color: var(--t2);
    font-size: 11.5px; font-family: var(--fn); cursor: pointer;
    transition: border-color .15s, color .15s;
  }
  .gh-connected:hover { border-color: var(--border2); color: var(--t1); }

  /* New Issue btn */
  .new-issue-btn {
    display: flex; align-items: center; gap: 6px;
    background: #ffffff; border: none; border-radius: 8px;
    padding: 7px 15px; color: #000; font-size: 11.5px;
    font-family: var(--fn); font-weight: 600; cursor: pointer;
    transition: opacity .15s, transform .12s;
  }
  .new-issue-btn:hover { opacity: 0.88; transform: translateY(-1px); }

  /* Cancel/submit */
  .cancel-btn {
    flex: 1; padding: 9px; border-radius: 8px; background: transparent;
    border: 1px solid var(--border); color: var(--t2);
    font-size: 12px; font-family: var(--fn); cursor: pointer; transition: all .15s;
  }
  .cancel-btn:hover { border-color: var(--border2); color: var(--t1); }
  .submit-btn {
    flex: 2; padding: 9px; border-radius: 8px; border: none;
    background: #ffffff; color: #000;
    font-size: 12px; font-family: var(--fn); font-weight: 600;
    cursor: pointer; transition: opacity .15s;
  }
  .submit-btn:disabled { background: var(--raised); color: var(--t3); cursor: default; }
  .submit-btn:not(:disabled):hover { opacity: 0.86; }

  /* dropdown */
  .gh-dropdown {
    position: absolute; top: calc(100% + 6px); right: 0;
    width: 200px; background: #0c0c0c;
    border: 1px solid var(--border2); border-radius: 10px;
    box-shadow: 0 20px 50px rgba(0,0,0,0.8);
    overflow: hidden; z-index: 999; animation: fu .12s ease;
  }
  .gh-drop-item {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 13px; color: var(--t2); font-size: 12px;
    background: none; border: none; cursor: pointer;
    text-align: left; width: 100%; font-family: var(--fn);
    text-decoration: none; transition: background .1s;
  }
  .gh-drop-item:hover { background: var(--raised); }
  .gh-drop-divider { height: 1px; background: var(--border); }

  /* custom priority dropdown */
  .pri-trigger {
    width: 100%; display: flex; align-items: center; justify-content: space-between;
    background: transparent; border: 1px solid var(--border);
    border-radius: 8px; padding: 9px 12px; color: var(--t1); font-size: 13px;
    font-family: var(--fn); cursor: pointer; transition: border-color .15s;
  }
  .pri-trigger:hover { border-color: rgba(255,255,255,0.18); }
  .pri-trigger:focus { outline: none; border-color: rgba(255,255,255,0.22); }
  .pri-trigger.pri-open { border-color: rgba(255,255,255,0.22); }
  .pri-menu {
    position: absolute; top: calc(100% + 5px); left: 0; right: 0;
    background: #0a0a0a; border: 1px solid var(--border2);
    border-radius: 9px; box-shadow: 0 14px 40px rgba(0,0,0,0.85);
    overflow: hidden; z-index: 1000; animation: fu .1s ease;
  }
  .pri-option {
    width: 100%; display: flex; align-items: center; gap: 8px;
    padding: 9px 12px; background: transparent; border: none;
    color: var(--t2); font-size: 12.5px; font-family: var(--fn);
    cursor: pointer; transition: background .1s, color .1s; text-align: left;
  }
  .pri-option:hover { background: var(--raised); color: var(--t1); }
  .pri-option.pri-selected { color: var(--t1); background: rgba(255,255,255,0.04); }
  .pri-option:not(:last-child) { border-bottom: 1px solid var(--border); }

`;

/* ─── Constants ─────────────────────────────────────────────── */
const PRIORITIES = ["Low", "Medium", "High"];

const ISSUE_TYPES = [
  { value:"Bug",         label:"Bug"         },
  { value:"Feature",     label:"Feature"     },
  { value:"Improvement", label:"Improvement" },
  { value:"Task",        label:"Task"        },
];

const COLS = [
  { id:"Todo",        label:"Todo",        dot:"#8a8a8a" },
  { id:"In Progress", label:"In Progress", dot:"#a0a0a0" },
  { id:"Done",        label:"Done",        dot:"#c0c0c0" },
];

/* status badge colors — monochrome system */
const STATUS_COLOR = {
  "Todo":        { dot:"#8a8a8a", label:"#8a8a8a" },
  "In Progress": { dot:"#a0a0a0", label:"#a0a0a0" },
  "Done":        { dot:"#c0c0c0", label:"#c0c0c0" },
};

/* type + priority — white/monochrome system */
const TYPE_BADGE = {
  Bug:         { bg:"rgba(255,255,255,0.06)", color:"#e0e0e0", border:"rgba(255,255,255,0.15)" },
  Feature:     { bg:"rgba(255,255,255,0.06)", color:"#e0e0e0", border:"rgba(255,255,255,0.15)" },
  Improvement: { bg:"rgba(255,255,255,0.06)", color:"#e0e0e0", border:"rgba(255,255,255,0.15)" },
  Task:        { bg:"rgba(255,255,255,0.06)", color:"#e0e0e0", border:"rgba(255,255,255,0.15)" },
};
const PRI_BADGE = {
  High:   { bg:"transparent", color:"#f0f0f0", border:"rgba(255,255,255,0.2)" },
  Medium: { bg:"transparent", color:"#b0b0b0", border:"rgba(255,255,255,0.12)" },
  Low:    { bg:"transparent", color:"#808080", border:"rgba(255,255,255,0.08)" },
};
const AV_COLORS = ["#c8c8c8","#a0a0a0","#787878","#585858","#383838","#282828"];

/* ─── Helpers ─────────────────────────────────────────────────── */
function Avatar({ name="", avatar, color="#555", size=28 }) {
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", flexShrink:0, background:color, display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*.38, fontWeight:600, color:"#000", overflow:"hidden" }}>
      {avatar ? <img src={avatar} alt={name} style={{ width:"100%",height:"100%",objectFit:"cover" }} /> : name[0]?.toUpperCase()}
    </div>
  );
}

function StackedAvatars({ assignees=[] }) {
  if (!assignees.length) return null;
  const vis = assignees.slice(0, 3);
  return (
    <div style={{ display:"flex", alignItems:"center" }}>
      {vis.map((a, i) => (
        <div key={a._id??i} style={{ marginLeft:i?-6:0, zIndex:vis.length-i, border:"2px solid #000", borderRadius:"50%", flexShrink:0 }}>
          <Avatar name={a.name||a.email} avatar={a.avatar} color={AV_COLORS[i%AV_COLORS.length]} size={20} />
        </div>
      ))}
      {assignees.length > 3 && (
        <div style={{ marginLeft:-6, width:20, height:20, borderRadius:"50%", background:"var(--raised)", border:"2px solid #000", display:"flex", alignItems:"center", justifyContent:"center", fontSize:8, fontWeight:700, color:"var(--t3)", flexShrink:0 }}>
          +{assignees.length-3}
        </div>
      )}
    </div>
  );
}

/* ─── IssueCard ──────────────────────────────────────────────── */
function IssueCard({ issue, onClick, dragging=false }) {
  const tc = TYPE_BADGE[issue.type] || TYPE_BADGE.Task;
  const pc = PRI_BADGE[issue.priority] || PRI_BADGE.Low;
  const overdue = issue.dueDate && new Date(issue.dueDate) < new Date() && issue.status !== "Done";
  return (
    <div onClick={onClick} className={`ic${dragging?" dr-dragging":""}`}>
      <div className="ic-inner" style={{ padding:"13px 14px" }}>
        <div style={{ display:"flex", alignItems:"flex-start", gap:8, marginBottom:issue.description?6:0 }}>
          <p style={{ flex:1, fontSize:12.5, fontWeight:500, color:"var(--t1)", lineHeight:1.5, display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>
            {issue.title}
          </p>
          <div style={{ display:"flex", gap:3, flexShrink:0 }}>
            <span className="bdg" style={{ background:tc.bg, color:tc.color, borderColor:tc.border }}>{issue.type}</span>
            <span className="bdg" style={{ background:pc.bg, color:pc.color, borderColor:pc.border }}>{issue.priority}</span>
          </div>
        </div>
        {issue.description && (
          <p style={{ fontSize:11.5, color:"var(--t3)", lineHeight:1.5, marginBottom:6, display:"-webkit-box", WebkitLineClamp:1, WebkitBoxOrient:"vertical", overflow:"hidden" }}>
            {issue.description}
          </p>
        )}
        {(issue.dueDate || issue.assignedTo?.length > 0) && (
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginTop:9, paddingTop:9, borderTop:"1px solid var(--border)" }}>
            {issue.dueDate ? (
              <div style={{ display:"flex", alignItems:"center", gap:4, fontSize:10.5, color:overdue?"#fc8181":"var(--t3)", fontFamily:"var(--mo)" }}>
                <Calendar size={9} />
                {new Date(issue.dueDate).toLocaleDateString("en-US",{month:"short",day:"numeric"})}
                {overdue && <span style={{ fontSize:9, background:"rgba(252,129,129,0.08)", color:"#fc8181", border:"1px solid rgba(252,129,129,0.18)", padding:"1px 5px", borderRadius:4, fontWeight:600 }}>Overdue</span>}
              </div>
            ) : <span />}
            <StackedAvatars assignees={issue.assignedTo||[]} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── KanbanBoard ────────────────────────────────────────────── */
function KanbanBoard({ issues, onIssueClick, onStatusChange }) {
  const grouped = COLS.reduce((a, c) => { a[c.id] = issues.filter(i => i.status === c.id); return a; }, {});
  const onDragEnd = async ({ destination, source, draggableId }) => {
    if (!destination || destination.droppableId === source.droppableId) return;
    await onStatusChange(draggableId, destination.droppableId);
  };
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="max-md:!overflow-x-auto max-md:!snap-x max-md:!snap-mandatory custom-scrollbar" style={{ display:"flex", gap:12, height:"100%", paddingBottom:16 }}>
        {COLS.map(col => (
          <div key={col.id} className="max-md:!min-w-[85vw] max-md:!snap-center" style={{ flex:1, minWidth:0, display:"flex", flexDirection:"column" }}>
            <div className="col-hdr">
              <span style={{ width:6, height:6, borderRadius:"50%", background:col.dot, display:"inline-block", flexShrink:0 }} />
              {col.label}
              <span style={{ marginLeft:"auto", fontSize:10.5, color:"var(--t4)", fontFamily:"var(--mo)" }}>{grouped[col.id].length}</span>
            </div>
            <Droppable droppableId={col.id}>
              {(provided, snap) => (
                <div ref={provided.innerRef} {...provided.droppableProps}
                  className={`drop-zone${snap.isDraggingOver?" drop-over":""}`}
                  style={{ flex:1, display:"flex", flexDirection:"column", gap:7, overflowY:"auto", maxHeight:"100%" }}>
                  {grouped[col.id].length === 0 && !snap.isDraggingOver && (
                    <div style={{ textAlign:"center", padding:"20px 12px", border:"1px dashed var(--border)", borderRadius:8, color:"var(--t4)", fontSize:11.5 }}>
                      Empty
                    </div>
                  )}
                  {grouped[col.id].map((issue, index) => (
                    <Draggable key={issue._id} draggableId={issue._id} index={index}>
                      {(provided, snap) => (
                        <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                          <IssueCard issue={issue} onClick={() => onIssueClick(issue._id)} dragging={snap.isDragging} />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
}

/* ─── GitHub dropdown menu ──────────────────────────────────── */
function GithubMenu({ project, onChangeRepo, onDisconnect, disconnecting }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div style={{ position:"relative" }} ref={ref}>
      <button onClick={() => setOpen(p => !p)} className="gh-connected">
        <Github size={13} strokeWidth={1.8} />
        <span style={{ maxWidth:110, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", fontSize:11.5 }}>
          {project.github.repoFullName}
        </span>
        <span style={{ width:5, height:5, borderRadius:"50%", background:"#4ade80", flexShrink:0 }} />
        <ChevronDown size={11} style={{ transform:open?"rotate(180deg)":"none", transition:"transform .15s", color:"var(--t3)" }} />
      </button>
      {open && (
        <div className="gh-dropdown">
          <a href={project.github.repoUrl} target="_blank" rel="noopener noreferrer"
            className="gh-drop-item" onClick={() => setOpen(false)}>
            <ExternalLink size={12} style={{ color:"var(--t3)" }} /> View on GitHub
          </a>
          <div className="gh-drop-divider" />
          <button className="gh-drop-item" onClick={() => { setOpen(false); onChangeRepo(); }}>
            <RefreshCw size={12} style={{ color:"var(--t3)" }} /> Change Repo
          </button>
          <button className="gh-drop-item" onClick={() => { setOpen(false); onDisconnect(); }}
            style={{ color: disconnecting ? "var(--t3)" : "#fc8181" }}
            disabled={disconnecting}>
            <Unlink size={12} style={{ color:"inherit" }} /> {disconnecting ? "Disconnecting…" : "Disconnect"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────── */
export default function ProjectDetailPage({ params }) {
  const { id } = use(params);
  const router  = useRouter();

  const [project,           setProject]           = useState(null);
  const [issues,            setIssues]            = useState([]);
  const [loading,           setLoading]           = useState(true);
  const [view,              setView]              = useState("list");
  const [showIssueModal,    setShowIssueModal]    = useState(false);
  const [issueForm,         setIssueForm]         = useState({ title:"", description:"", priority:"Medium", dueDate:"", type:"Bug" });
  const [creating,          setCreating]          = useState(false);
  const [inviteData,        setInviteData]        = useState(null);
  const [generatingInvite,  setGeneratingInvite]  = useState(false);
  const [joinCode,          setJoinCode]          = useState("");
  const [memberMode,        setMemberMode]        = useState("invite");
  const [teams,             setTeams]             = useState([]);
  const [loadingTeams,      setLoadingTeams]      = useState(false);
  const [selectedTeamId,    setSelectedTeamId]    = useState(null);
  const [assignedTeam,      setAssignedTeam]      = useState(null);
  const [assigning,         setAssigning]         = useState(false);
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
  const [removing,          setRemoving]          = useState(false);
  const [disconnecting,     setDisconnecting]     = useState(false);
  const [priOpen,            setPriOpen]            = useState(false);
  const priRef = useRef(null);

  useEffect(() => {
    const el = document.createElement("style"); el.textContent = CSS; document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  useEffect(() => {
    const h = e => { if (e.key === "Escape") { setShowIssueModal(false); setShowRemoveConfirm(false); setPriOpen(false); } };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  useEffect(() => {
    const h = e => { if (priRef.current && !priRef.current.contains(e.target)) setPriOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const fetchData = async () => {
    try {
      const [proj, iss] = await Promise.all([api.get(`/projects/${id}`), api.get(`/issues/project/${id}`)]);
      setProject(proj.data); setIssues(iss.data);
      if (proj.data.assignedTeam) setAssignedTeam(proj.data.assignedTeam);
    } catch { toast.error("Failed to load project"); }
    finally { setLoading(false); }
  };

  const fetchTeams = async () => {
    if (teams.length > 0) return;
    setLoadingTeams(true);
    try { const { data } = await api.get("/teams"); setTeams(data); }
    catch { toast.error("Failed to load teams"); }
    finally { setLoadingTeams(false); }
  };

  useEffect(() => { if (id) fetchData(); }, [id]);

  const handleCreateIssue = async e => {
    e.preventDefault(); setCreating(true);
    try {
      const { data } = await api.post("/issues", { ...issueForm, projectId:id });
      setIssues(prev => [data, ...prev]);
      toast.success("Issue created");
      setShowIssueModal(false);
      setIssueForm({ title:"", description:"", priority:"Medium", dueDate:"", type:"Bug" });
    } catch (err) { toast.error(err.response?.data?.message || "Failed to create issue"); }
    finally { setCreating(false); }
  };

  const handleStatusChange = async (issueId, newStatus) => {
    setIssues(prev => prev.map(i => i._id === issueId ? {...i, status:newStatus} : i));
    try { await api.put(`/issues/${issueId}`, { status:newStatus }); toast.success(`Moved to "${newStatus}"`); }
    catch { toast.error("Failed to update status"); fetchData(); }
  };

  const handleGenerateInvite = async () => {
    setGeneratingInvite(true);
    try { const { data } = await api.post(`/invite/projects/${id}/generate-invite`); setInviteData(data); toast.success("Invite generated"); }
    catch { toast.error("Failed to generate invite"); }
    finally { setGeneratingInvite(false); }
  };

  const handleJoinByCode = async e => {
    e.preventDefault();
    try { await api.post("/invite/projects/join/code", { code:joinCode }); toast.success("Joined project!"); setJoinCode(""); }
    catch (err) { toast.error(err.response?.data?.message || "Invalid code"); }
  };

  const handleAssignTeam = async () => {
    if (!selectedTeamId) return; setAssigning(true);
    try { const { data } = await api.post(`/projects/${id}/assign-team`, { teamId:selectedTeamId }); setAssignedTeam(data.team); toast.success("Team assigned"); }
    catch (err) { toast.error(err.response?.data?.message || "Failed to assign team"); }
    finally { setAssigning(false); }
  };

  const handleRemoveTeam = async () => {
    setRemoving(true);
    try {
      await api.delete(`/projects/${id}/assign-team`);
      setAssignedTeam(null); setSelectedTeamId(null); setMemberMode("invite"); setShowRemoveConfirm(false);
      toast.success("Team removed");
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setRemoving(false); }
  };

  const copy = text => { navigator.clipboard.writeText(text); toast.success("Copied"); };

  if (loading) return (
    <ProtectedRoute>
      <div className="dr" style={{ display:"flex", minHeight:"100vh", paddingTop:60 }}>
        <Sidebar />
        <main style={{ flex:1, padding:"32px 40px", display:"flex", flexDirection:"column", gap:12 }}>
          {[60, 200, 120].map((h, i) => <div key={i} className="sk" style={{ height:h }} />)}
        </main>
      </div>
    </ProtectedRoute>
  );

  const isGH = !!project?.github?.repoFullName;
  const todoCnt = issues.filter(i => i.status === "Todo").length;
  const inpCnt  = issues.filter(i => i.status === "In Progress").length;
  const doneCnt = issues.filter(i => i.status === "Done").length;

  return (
    <ProtectedRoute>
      <div className="dr" style={{ position:"fixed", inset:0, display:"flex", overflow:"hidden", paddingTop:60 }}>
        <Sidebar />

        <main style={{ flex:1, minWidth:0, display:"flex", flexDirection:"column", height:"100%", overflow:"hidden", position:"relative" }}>

          {/* ── Page Header ── */}
          <div className="f0 max-md:!px-4 max-md:!pt-4 max-md:!pb-3" style={{
            flexShrink:0, padding:"14px 24px",
            borderBottom:"1px solid var(--border)",
            background:"#000",
            position:"relative", zIndex:10,
          }}>
            <div className="max-md:!flex-col max-md:!items-start max-md:!gap-4" style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:16 }}>

              {/* Left: back + title */}
              <div style={{ display:"flex", alignItems:"center", gap:12, minWidth:0 }}>
                <button className="back-btn" onClick={() => router.push("/projects")}>
                  <ArrowLeft size={12} strokeWidth={2} /> Projects
                </button>

                <div className="v-div" />

                <div style={{ display:"flex", alignItems:"center", gap:9, minWidth:0 }}>
                  {/* project initial */}
                  <div style={{ width:28, height:28, borderRadius:7, background:"var(--raised)", border:"1px solid var(--border2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:600, color:"var(--t2)", flexShrink:0 }}>
                    {project?.name?.[0]?.toUpperCase()}
                  </div>
                  <div style={{ minWidth:0 }}>
                    <h1 style={{ fontSize:13.5, fontWeight:500, color:"var(--t1)", letterSpacing:"-0.025em", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", lineHeight:1.3 }}>
                      {project?.name}
                    </h1>
                    {project?.description && (
                      <p style={{ fontSize:11, color:"var(--t3)", marginTop:1, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                        {project.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: stats + controls */}
              <div className="max-md:!w-full max-md:!overflow-x-auto max-md:!pb-1 custom-scrollbar" style={{ display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>

                {/* Status stat strip */}
                <div className="stat-strip">
                  {[
                    { label:"Todo",        count:todoCnt, dot:"#8a8a8a" },
                    { label:"In Progress", count:inpCnt,  dot:"#a0a0a0" },
                    { label:"Done",        count:doneCnt, dot:"#c0c0c0" },
                  ].map((s, i, arr) => (
                    <div key={s.label} className="stat-cell"
                      style={{ borderRight: i < arr.length-1 ? "1px solid var(--border)" : "none" }}>
                      <span style={{ width:5, height:5, borderRadius:"50%", background:s.dot, flexShrink:0 }} />
                      <span style={{ fontSize:11.5, fontWeight:500, color:"var(--t2)", fontFamily:"var(--mo)" }}>{s.count}</span>
                      <span style={{ fontSize:11, color:"var(--t3)" }}>{s.label}</span>
                    </div>
                  ))}
                </div>

                <div className="v-div" />

                {/* View toggle */}
                <div className="vtog">
                  {[["list","List",<List size={11}/>],["board","Board",<LayoutGrid size={11}/>]].map(([v,l,ic]) => (
                    <button key={v} className="vtog-btn" onClick={() => setView(v)}
                      style={{ background:view===v?"var(--raised)":"transparent", color:view===v?"var(--t1)":"var(--t3)" }}>
                      {ic} {l}
                    </button>
                  ))}
                </div>

                {/* GitHub */}
                {isGH
                  ? <GithubMenu project={project}
                      onChangeRepo={() => router.push(`/projects/${id}/settings`)}
                      onDisconnect={async () => {
                        setDisconnecting(true);
                        try { await api.delete(`/github/repo/${id}`); setProject(p => ({...p, github:null})); toast.success("GitHub disconnected"); }
                        catch(err) { toast.error(err.response?.data?.message || "Failed"); }
                        finally { setDisconnecting(false); }
                      }}
                      disconnecting={disconnecting} />
                  : <button onClick={() => router.push(`/projects/${id}/settings`)}
                      style={{ display:"flex", alignItems:"center", gap:6, background:"transparent", border:"1px solid var(--border)", borderRadius:8, padding:"6px 11px", color:"var(--t3)", fontSize:11.5, fontFamily:"var(--fn)", cursor:"pointer", transition:"all .15s" }}
                      onMouseEnter={e => { e.currentTarget.style.color="var(--t2)"; e.currentTarget.style.borderColor="var(--border2)"; }}
                      onMouseLeave={e => { e.currentTarget.style.color="var(--t3)"; e.currentTarget.style.borderColor="var(--border)"; }}>
                      <Github size={13} strokeWidth={1.8} /> Connect GitHub
                    </button>
                }

                <button className="new-issue-btn max-md:!px-3 max-md:!py-1.5" onClick={() => setShowIssueModal(true)}>
                  <Plus size={12} strokeWidth={2.5} /> <span className="max-md:!hidden">New Issue</span><span className="hidden max-md:!inline">New</span>
                </button>
              </div>
            </div>
          </div>

          {/* ── Content ── */}
          <div style={{ flex:1, overflow:"hidden", display:"flex" }}>

            {/* Board view */}
            {view === "board" && (
              <div className="max-md:!px-4 max-md:!py-4" style={{ flex:1, overflowX:"auto", overflowY:"hidden", padding:"20px 24px" }}>
                {issues.length === 0 ? (
                  <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"70%", gap:10 }}>
                    <div style={{ width:40, height:40, borderRadius:10, background:"var(--raised)", border:"1px solid var(--border)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <Bug size={18} color="var(--t3)" strokeWidth={1.5} />
                    </div>
                    <p style={{ fontSize:12.5, color:"var(--t3)" }}>No issues yet</p>
                  </div>
                ) : (
                  <KanbanBoard issues={issues} onIssueClick={iid => router.push(`/issues/${iid}`)} onStatusChange={handleStatusChange} />
                )}
              </div>
            )}

            {/* List view */}
            {view === "list" && (
              <div className="max-md:!px-4 max-md:!py-4" style={{ flex:1, overflowY:"auto", padding:"20px 24px 32px" }}>
                <div className="max-md:!flex max-md:!flex-col max-md:!gap-6" style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:20 }}>

                  {/* Issues column */}
                  <div className="f1">
                    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
                      <Bug size={12} color="var(--t3)" strokeWidth={1.8} />
                      <span style={{ fontSize:12, fontWeight:500, color:"var(--t2)" }}>Issues</span>
                      <span style={{ fontSize:10.5, color:"var(--t3)", fontFamily:"var(--mo)", background:"var(--raised)", border:"1px solid var(--border)", padding:"1px 7px", borderRadius:4 }}>
                        {issues.length}
                      </span>
                    </div>

                    {issues.length === 0 ? (
                      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"44px 20px", background:"transparent", border:"1px dashed var(--border)", borderRadius:10, gap:10 }}>
                        <Bug size={26} color="var(--t4)" strokeWidth={1.5} />
                        <p style={{ fontSize:12.5, color:"var(--t3)" }}>No issues yet</p>
                        <button onClick={() => setShowIssueModal(true)}
                          style={{ background:"transparent", border:"1px solid var(--border2)", borderRadius:7, padding:"7px 14px", color:"var(--t2)", fontSize:12, fontFamily:"var(--fn)", cursor:"pointer", transition:"all .15s" }}
                          onMouseEnter={e => e.currentTarget.style.color="var(--t1)"}
                          onMouseLeave={e => e.currentTarget.style.color="var(--t2)"}>
                          + Create Issue
                        </button>
                      </div>
                    ) : (
                      <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
                        {issues.map(issue => (
                          <IssueCard key={issue._id} issue={issue} onClick={() => router.push(`/issues/${issue._id}`)} />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right sidebar */}
                  <div className="f2" style={{ display:"flex", flexDirection:"column", gap:12, position:"sticky", top:0, alignSelf:"start" }}>

                    {assignedTeam ? (
                      /* ── Assigned team panel ── */
                      <div className="panel">
                        <div className="panel-hdr">
                          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
                            <div style={{ display:"flex", alignItems:"center", gap:9 }}>
                              <div style={{ width:30, height:30, borderRadius:7, background:"var(--raised)", border:"1px solid var(--border)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                                <Users size={13} color="var(--t2)" />
                              </div>
                              <div>
                                <p style={{ fontSize:12.5, fontWeight:500, color:"var(--t1)", marginBottom:1 }}>{assignedTeam.name}</p>
                                <p style={{ fontSize:10.5, color:"var(--t3)" }}>{assignedTeam.members?.length ?? 0} members</p>
                              </div>
                            </div>
                            <button onClick={() => setShowRemoveConfirm(true)}
                              style={{ background:"transparent", border:"1px solid var(--border)", borderRadius:6, padding:"4px 8px", color:"var(--t3)", fontSize:11, cursor:"pointer", fontFamily:"var(--fn)", display:"flex", alignItems:"center", gap:4, transition:"all .15s" }}
                              onMouseEnter={e => { e.currentTarget.style.color="#fc8181"; e.currentTarget.style.borderColor="rgba(252,129,129,0.3)"; }}
                              onMouseLeave={e => { e.currentTarget.style.color="var(--t3)"; e.currentTarget.style.borderColor="var(--border)"; }}>
                              <X size={9}/> Remove
                            </button>
                          </div>
                          <span style={{ display:"inline-flex", alignItems:"center", gap:4, fontSize:10, fontFamily:"var(--mo)", color:"var(--t3)", border:"1px solid var(--border)", padding:"2px 8px", borderRadius:4 }}>
                            <span style={{ width:4, height:4, borderRadius:"50%", background:"#aaa" }} /> Team assigned
                          </span>
                        </div>
                        <div style={{ padding:"8px 10px" }}>
                          {assignedTeam.members?.length > 0 ? assignedTeam.members.map((m, i) => {
                            const u = m?.user; const name = u?.name || u?.email || "Unknown";
                            return (
                              <div key={u?._id ?? i} className="mrow">
                                <Avatar name={name} avatar={u?.avatar} color={AV_COLORS[i%AV_COLORS.length]} size={28} />
                                <div style={{ flex:1, minWidth:0 }}>
                                  <p style={{ fontSize:12, fontWeight:500, color:"var(--t1)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{name}</p>
                                  {u?.email && <p style={{ fontSize:10.5, color:"var(--t3)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{u.email}</p>}
                                </div>
                                {m?.role === "admin"
                                  ? <span className="bdg" style={{ background:"transparent", color:"var(--t2)", borderColor:"var(--border)" }}><Shield size={8}/> admin</span>
                                  : <span style={{ fontSize:10, color:"var(--t4)", fontFamily:"var(--mo)" }}>member</span>}
                              </div>
                            );
                          }) : (
                            <div style={{ textAlign:"center", padding:"18px", color:"var(--t4)", fontSize:12 }}>No members</div>
                          )}
                        </div>
                      </div>

                    ) : (
                      <>
                        {/* Mode toggle */}
                        <div className="panel" style={{ padding:12 }}>
                          <p style={{ fontFamily:"var(--mo)", fontSize:9.5, color:"var(--t3)", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:9 }}>Add members via</p>
                          <div className="mtog">
                            {[["invite","Invite Link"],["team","Assign Team"]].map(([mode,label]) => (
                              <button key={mode} className="mtog-btn"
                                onClick={() => { setMemberMode(mode); if (mode === "team") fetchTeams(); }}
                                style={{ background:memberMode===mode?"var(--raised)":"transparent", color:memberMode===mode?"var(--t1)":"var(--t3)" }}>
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {memberMode === "invite" && (
                          <>
                            {/* Invite link */}
                            <div className="panel" style={{ padding:14 }}>
                              <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:12 }}>
                                <Link2 size={12} color="var(--t3)" strokeWidth={1.8} />
                                <span style={{ fontSize:12, fontWeight:500, color:"var(--t2)" }}>Invite Link</span>
                              </div>
                              <button onClick={handleGenerateInvite} disabled={generatingInvite}
                                style={{ width:"100%", padding:"9px", background:"#ffffff", border:"none", borderRadius:7, color:"#000", fontSize:12, fontFamily:"var(--fn)", fontWeight:600, cursor:"pointer", opacity:generatingInvite?.6:1, transition:"opacity .15s" }}>
                                {generatingInvite ? "Generating…" : "Generate Code & Link"}
                              </button>
                              {inviteData && (
                                <div style={{ display:"flex", flexDirection:"column", gap:7, marginTop:11 }}>
                                  {[{label:"Code",value:inviteData.inviteCode},{label:"Link",value:inviteData.inviteLink}].map(({label,value}) => (
                                    <div key={label} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:"var(--raised)", border:"1px solid var(--border)", borderRadius:7, padding:"7px 10px" }}>
                                      <span style={{ fontSize:10.5, color:"var(--t2)", fontFamily:"var(--mo)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", maxWidth:180 }}>{value}</span>
                                      <button onClick={() => copy(value)} style={{ background:"transparent", border:"1px solid var(--border)", borderRadius:5, padding:"3px 5px", cursor:"pointer", color:"var(--t3)", display:"flex", flexShrink:0, transition:"all .12s" }}
                                        onMouseEnter={e => { e.currentTarget.style.color="var(--t1)"; e.currentTarget.style.borderColor="var(--border2)"; }}
                                        onMouseLeave={e => { e.currentTarget.style.color="var(--t3)"; e.currentTarget.style.borderColor="var(--border)"; }}>
                                        <Copy size={10} />
                                      </button>
                                    </div>
                                  ))}
                                  <p style={{ fontSize:10, color:"var(--t4)", fontFamily:"var(--mo)" }}>
                                    Expires: {new Date(inviteData.expiresAt).toLocaleDateString()}
                                  </p>
                                </div>
                              )}
                            </div>

                            {/* Join by code */}
                            <div className="panel" style={{ padding:14 }}>
                              <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:11 }}>
                                <Hash size={12} color="var(--t3)" strokeWidth={1.8} />
                                <span style={{ fontSize:12, fontWeight:500, color:"var(--t2)" }}>Join via Code</span>
                              </div>
                              <form onSubmit={handleJoinByCode} style={{ display:"flex", gap:7 }}>
                                <input value={joinCode} onChange={e => setJoinCode(e.target.value)}
                                  placeholder="BF-XXXXXX" className="di"
                                  style={{ fontFamily:"var(--mo)", fontSize:11.5 }} />
                                <button type="submit"
                                  style={{ padding:"9px 13px", background:"transparent", border:"1px solid var(--border2)", borderRadius:7, color:"var(--t2)", fontSize:12, fontFamily:"var(--fn)", fontWeight:500, cursor:"pointer", whiteSpace:"nowrap", flexShrink:0, transition:"all .15s" }}
                                  onMouseEnter={e => { e.currentTarget.style.color="var(--t1)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.2)"; }}
                                  onMouseLeave={e => { e.currentTarget.style.color="var(--t2)"; e.currentTarget.style.borderColor="var(--border2)"; }}>
                                  Join
                                </button>
                              </form>
                            </div>
                          </>
                        )}

                        {memberMode === "team" && (
                          <div className="panel" style={{ padding:14 }}>
                            <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:12 }}>
                              <Users size={12} color="var(--t3)" strokeWidth={1.8} />
                              <span style={{ fontSize:12, fontWeight:500, color:"var(--t2)" }}>Assign a Team</span>
                            </div>
                            {loadingTeams ? (
                              <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                                {[1,2,3].map(i => <div key={i} className="sk" style={{ height:48 }} />)}
                              </div>
                            ) : teams.length === 0 ? (
                              <div style={{ textAlign:"center", padding:"20px", border:"1px dashed var(--border)", borderRadius:8, color:"var(--t4)", fontSize:12 }}>No teams found</div>
                            ) : (
                              <div style={{ display:"flex", flexDirection:"column", gap:6, marginBottom:11 }}>
                                {teams.map((team, i) => {
                                  const sel = selectedTeamId === team._id;
                                  return (
                                    <button key={team._id} onClick={() => setSelectedTeamId(sel ? null : team._id)}
                                      style={{ display:"flex", alignItems:"center", gap:9, padding:"9px 11px", borderRadius:8, border:`1px solid ${sel?"var(--border2)":"var(--border)"}`, background:sel?"var(--raised)":"transparent", cursor:"pointer", textAlign:"left", transition:"all .15s", fontFamily:"var(--fn)" }}
                                      onMouseEnter={e => { if(!sel) e.currentTarget.style.borderColor="var(--border2)"; }}
                                      onMouseLeave={e => { if(!sel) e.currentTarget.style.borderColor="var(--border)"; }}>
                                      <div style={{ width:28, height:28, borderRadius:7, background:"var(--raised)", border:"1px solid var(--border)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:12, fontWeight:600, color:"var(--t2)" }}>
                                        {team.name[0].toUpperCase()}
                                      </div>
                                      <div style={{ flex:1, minWidth:0 }}>
                                        <p style={{ fontSize:12, fontWeight:500, color:sel?"var(--t1)":"var(--t2)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{team.name}</p>
                                        <p style={{ fontSize:10.5, color:"var(--t3)" }}>{team.members?.length ?? 0} members</p>
                                      </div>
                                      <div style={{ width:14, height:14, borderRadius:"50%", border:`1.5px solid ${sel?"var(--t1)":"var(--t3)"}`, background:sel?"var(--t1)":"transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"all .15s" }}>
                                        {sel && <div style={{ width:5, height:5, borderRadius:"50%", background:"#000" }} />}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                            <button onClick={handleAssignTeam} disabled={!selectedTeamId || assigning}
                              style={{ width:"100%", padding:"9px", background:selectedTeamId?"#ffffff":"transparent", border:`1px solid ${selectedTeamId?"#fff":"var(--border)"}`, borderRadius:7, color:selectedTeamId?"#000":"var(--t3)", fontSize:12, fontFamily:"var(--fn)", fontWeight:selectedTeamId?600:400, cursor:selectedTeamId?"pointer":"default", transition:"all .15s" }}>
                              {assigning ? "Assigning…" : selectedTeamId ? `Assign "${teams.find(t=>t._id===selectedTeamId)?.name}"` : "Select a team"}
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ── Remove Team Confirm ── */}
      {showRemoveConfirm && (
        <div className="mo-ov" onClick={e => { if(e.target===e.currentTarget) setShowRemoveConfirm(false); }}>
          <div style={{ background:"#000000", border:"1px solid var(--border2)", borderRadius:12, padding:"24px", width:"100%", maxWidth:360, boxShadow:"0 32px 80px rgba(0,0,0,0.9)" }}>
            <div style={{ display:"flex", alignItems:"center", gap:11, marginBottom:14 }}>
              <div style={{ width:34, height:34, borderRadius:9, background:"var(--raised)", border:"1px solid rgba(252,129,129,0.2)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <AlertTriangle size={15} color="#fc8181" strokeWidth={1.8} />
              </div>
              <div>
                <p style={{ fontSize:13.5, fontWeight:500, color:"var(--t1)", marginBottom:2, letterSpacing:"-0.02em" }}>Remove Team?</p>
                <p style={{ fontSize:11.5, color:"var(--t3)" }}>This will unlink the team from this project</p>
              </div>
            </div>
            <p style={{ fontSize:12.5, color:"var(--t3)", marginBottom:20, lineHeight:1.65 }}>
              <span style={{ color:"var(--t2)" }}>{assignedTeam?.name}</span> will be removed. Members won't lose access to the team itself.
            </p>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => setShowRemoveConfirm(false)} disabled={removing} className="cancel-btn">
                Cancel
              </button>
              <button onClick={handleRemoveTeam} disabled={removing}
                style={{ flex:1, padding:"9px", borderRadius:8, background:"transparent", border:"1px solid rgba(252,129,129,0.3)", color:"#fc8181", fontSize:12, fontFamily:"var(--fn)", fontWeight:500, cursor:"pointer", transition:"all .15s" }}
                onMouseEnter={e => e.currentTarget.style.background="rgba(252,129,129,0.08)"}
                onMouseLeave={e => e.currentTarget.style.background="transparent"}>
                {removing ? "Removing…" : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── New Issue Modal ── */}
      {showIssueModal && (
        <div className="mo-ov max-md:!p-4 max-md:!items-end max-md:!pb-0" onClick={e => { if(e.target===e.currentTarget) setShowIssueModal(false); }}>
          <div className="max-md:!p-5 max-md:!pb-10 max-md:!rounded-b-none max-md:!border-b-0 max-md:!max-h-[85vh]" style={{ background:"#000000", border:"1px solid var(--border2)", borderRadius:14, padding:"24px", width:"100%", maxWidth:440, boxShadow:"0 40px 90px rgba(0,0,0,0.95)", maxHeight:"92vh", overflowY:"auto", scrollbarWidth: "none" }}>

            {/* Header */}
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
              <div style={{ display:"flex", alignItems:"center", gap:9 }}>
                <Bug size={13} color="var(--t2)" strokeWidth={1.8} />
                <span style={{ fontSize:14, fontWeight:500, color:"var(--t1)", letterSpacing:"-0.025em" }}>New Issue</span>
              </div>
              <button className="close-btn" onClick={() => setShowIssueModal(false)}>
                <X size={12} />
              </button>
            </div>

            <form onSubmit={handleCreateIssue} style={{ display:"flex", flexDirection:"column", gap:15 }}>
              <div>
                <label className="field-label">Title</label>
                <input required value={issueForm.title}
                  onChange={e => setIssueForm({...issueForm, title:e.target.value})}
                  placeholder="What needs to be tracked?" className="di" autoFocus />
              </div>

              <div>
                <label className="field-label">Description <span style={{ textTransform:"none", letterSpacing:0, opacity:.5 }}>(optional)</span></label>
                <textarea rows={3} value={issueForm.description}
                  onChange={e => setIssueForm({...issueForm, description:e.target.value})}
                  placeholder="Describe the issue…" className="di" />
              </div>

              <div>
                <label className="field-label">Type</label>
                <div style={{ display:"flex", gap:7 }}>
                  {ISSUE_TYPES.map(t => {
                    const active = issueForm.type === t.value;
                    return (
                      <button key={t.value} type="button" className="type-btn"
                        onClick={() => setIssueForm({...issueForm, type:t.value})}
                        style={{ background:active?"var(--raised)":"transparent", borderColor:active?"var(--border2)":"var(--border)", color:active?"var(--t1)":"var(--t3)" }}>
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <div>
                  <label className="field-label">Priority</label>
                  <div style={{ position:"relative" }} ref={priRef}>
                    <button type="button" className={`pri-trigger${priOpen?" pri-open":""}`}
                      onClick={() => setPriOpen(p => !p)}>
                      <span>{issueForm.priority}</span>
                      <ChevronDown size={11} color="var(--t3)" style={{ transform:priOpen?"rotate(180deg)":"none", transition:"transform .15s" }} />
                    </button>
                    {priOpen && (
                      <div className="pri-menu">
                        {PRIORITIES.map(p => (
                          <button key={p} type="button"
                            className={`pri-option${issueForm.priority===p?" pri-selected":""}`}
                            onClick={() => { setIssueForm({...issueForm, priority:p}); setPriOpen(false); }}>
                            <span style={{ width:6, height:6, borderRadius:"50%", background: p==="High"?"#f0f0f0":p==="Medium"?"#888":"#444", flexShrink:0 }} />
                            {p}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <label className="field-label">Due Date</label>
                  <input type="date" value={issueForm.dueDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={e => setIssueForm({...issueForm, dueDate:e.target.value})}
                    className="di" style={{ colorScheme:"dark" }} />
                </div>
              </div>

              <div style={{ display:"flex", gap:8, marginTop:4 }}>
                <button type="button" className="cancel-btn" onClick={() => setShowIssueModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn" disabled={creating || !issueForm.title.trim()}>
                  {creating ? "Creating…" : `Create ${issueForm.type}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
}