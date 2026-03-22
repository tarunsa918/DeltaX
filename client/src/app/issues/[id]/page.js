"use client";
import { useEffect, useState, useRef } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/axios";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import {
  Bug, ArrowLeft, Send, Trash2, MessageSquare,
  Clock, ChevronDown, Check, UserPlus, X,
  Github, ExternalLink, Link2, Copy,Sparkles, Hash
} from "lucide-react";

// ─── DESIGN TOKENS ───────────────────────────────────────
const STATUS = {
  "Todo":        { dot: "bg-zinc-500",    text: "text-zinc-500",    bg: "bg-white/[0.05]",  border: "border-white/10",      label: "Todo"        },
  "In Progress": { dot: "bg-indigo-400",  text: "text-indigo-400",  bg: "bg-indigo-500/10", border: "border-indigo-500/20", label: "In Progress" },
  "Done":        { dot: "bg-emerald-400", text: "text-emerald-400", bg: "bg-emerald-500/10",border: "border-emerald-500/20",label: "Done"        },
};
const PRIORITY = {
  Low:    { color: "text-zinc-400",  bg: "bg-white/[0.04]",     dot: "bg-zinc-500"    },
  Medium: { color: "text-indigo-400",bg: "bg-indigo-500/[0.08]",dot: "bg-indigo-400" },
  High:   { color: "text-rose-400",  bg: "bg-rose-500/[0.08]",  dot: "bg-rose-400"    },
};
const TYPE_CFG = {
  Bug:         { label: "Bug",         color: "text-zinc-300",  bg: "bg-white/[0.06]",  border: "border-white/[0.12]", dot: "bg-zinc-400"  },
  Feature:     { label: "Feature",     color: "text-zinc-300",  bg: "bg-white/[0.06]",  border: "border-white/[0.12]", dot: "bg-zinc-400"  },
  Improvement: { label: "Improvement", color: "text-zinc-300",  bg: "bg-white/[0.06]",  border: "border-white/[0.12]", dot: "bg-zinc-400"  },
  Task:        { label: "Task",        color: "text-zinc-300",  bg: "bg-white/[0.06]",  border: "border-white/[0.12]", dot: "bg-zinc-400"  },
};
const ISSUE_TYPES = ["Bug", "Feature", "Improvement", "Task"];

// ─── HELPERS ─────────────────────────────────────────────
const rel = d => {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60)    return "just now";
  if (s < 3600)  return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const shortId = (id = "") => {
  const hex = id.replace(/[^a-f0-9]/gi, "");
  let code = "";
  for (let i = 0; i < 6; i++) {
    const byte = parseInt(hex.slice(i * 2, i * 2 + 2), 16) || i * 37;
    code += LETTERS[byte % LETTERS.length];
  }
  return code || "XXXXXX";
};

const AV_COLORS = [
  ["#6366f1","#8b5cf6"], ["#06b6d4","#3b82f6"],
  ["#10b981","#14b8a6"], ["#f59e0b","#f97316"],
];
const avatarGrad = (id = "") => {
  const s = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const [a, b] = AV_COLORS[s % AV_COLORS.length];
  return `linear-gradient(135deg,${a},${b})`;
};
const initials = (name = "") => name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";

// ─── ATOMS ───────────────────────────────────────────────
const Avatar = ({ name, userId = "", avatar = null, size = 26 }) => {
  if (avatar) return <img src={avatar} alt={name} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} className="ring-1 ring-white/10" />;
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", flexShrink: 0, background: avatarGrad(userId), display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.35, fontWeight: 700, color: "#fff" }} className="shadow-inner ring-1 ring-white/10">
      {initials(name)}
    </div>
  );
};

const SLabel = ({ children }) => <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest font-medium block mb-1.5">{children}</span>;

const Spinner = ({ size = 14, color = "currentColor" }) => (
  <span className="animate-spin inline-block" style={{ width: size, height: size, border: `2px solid ${color}`, borderTopColor: "transparent", borderRadius: "50%" }} />
);
function renderCommentText(text, onCommitClick) {
  const parts = text.split(/(@\[[^\]]+\]|#[a-f0-9]{7})/g);
  return parts.map((part, i) => {
    if (part.startsWith("@[")) {
  const name = part.slice(2, -1);
  return (
    <span key={i} style={{
      color: "#818cf8",
      fontWeight: 600,
      cursor: "default"
    }}>
      @{name}
    </span>
  );
}
    if (part.startsWith("#")) {
      return (
        <span key={i}
          onClick={() => onCommitClick(part.slice(1))}
          style={{
            color: "#4ade80", background: "rgba(74,222,128,0.08)",
            borderRadius: 4, padding: "1px 5px", fontWeight: 600,
            cursor: "pointer", fontFamily: "monospace",
            border: "1px solid rgba(74,222,128,0.2)",
            transition: "all 0.15s",
          }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(74,222,128,0.15)"; e.currentTarget.style.borderColor = "rgba(74,222,128,0.4)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "rgba(74,222,128,0.08)"; e.currentTarget.style.borderColor = "rgba(74,222,128,0.2)"; }}
        >
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
// ─── DROPDOWN ────────────────────────────────────────────
function TypeSelector({ current, onChange, updating }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const cur = TYPE_CFG[current] ?? TYPE_CFG.Bug;

  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} className="relative z-20">
      <SLabel>Type</SLabel>
      <button className={`w-full flex items-center justify-between cursor-pointer bg-white/[0.03] border rounded-lg py-2 px-3 hover:bg-white/[0.05] transition-colors disabled:opacity-50 ${cur.border}`} onClick={() => setOpen(o => !o)} disabled={updating}>
        <span className={`text-xs flex items-center gap-2 font-medium whitespace-nowrap overflow-hidden ${cur.color}`}>
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cur.dot}`} />
          <span className="truncate">{cur.label}</span>
        </span>
        <ChevronDown size={12} className={`text-zinc-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+6px)] left-0 right-0 z-[999] bg-zinc-950 border border-white/10 rounded-xl overflow-hidden shadow-2xl p-1">
          {ISSUE_TYPES.map(t => {
            const cfg = TYPE_CFG[t];
            return (
              <button key={t} className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left cursor-pointer transition-colors ${t === current ? cfg.bg + " " + cfg.color : "hover:bg-white/5 text-zinc-400 hover:text-zinc-200"}`}
                onClick={() => { if (t !== current) onChange(t); setOpen(false); }}>
                <span className="text-xs flex items-center gap-2 font-medium whitespace-nowrap overflow-hidden">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dot}`} />
                  <span className="truncate">{t}</span>
                </span>
                {t === current && <Check size={12} className="text-indigo-400 flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatusSelector({ current, onChange, updating }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const cur = STATUS[current] ?? STATUS["Todo"];

  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} className="relative z-10">
      <SLabel>Status</SLabel>
      <button className={`w-full flex items-center justify-between cursor-pointer bg-white/[0.03] border rounded-lg py-2 px-3 hover:bg-white/[0.05] transition-colors disabled:opacity-50 ${cur.border}`} onClick={() => setOpen(o => !o)} disabled={updating}>
        <span className={`text-xs flex items-center gap-2 font-medium ${cur.text}`}>
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cur.dot}`} />
          {cur.label}
        </span>
        <ChevronDown size={12} className={`text-zinc-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+6px)] left-0 right-0 z-40 bg-zinc-950/95 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 p-1">
          {Object.values(STATUS).map(s => (
            <button key={s.label} className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left cursor-pointer transition-colors ${s.label === current ? s.bg + " " + s.text : "hover:bg-white/5 text-zinc-400 hover:text-zinc-200"}`}
              onClick={() => { if (s.label !== current) onChange(s.label); setOpen(false); }}>
              <span className="text-xs flex items-center gap-2 font-medium">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${s.dot}`} />
                {s.label}
              </span>
              {s.label === current && <Check size={12} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── ASSIGNEE PICKER ─────────────────────────────────────
function AssigneePicker({ issue, projectId, isOwner, onUpdate }) {
  const [open,     setOpen]     = useState(false);
  const [members,  setMembers]  = useState([]);
  const [selected, setSelected] = useState(new Set((issue.assignedTo ?? []).map(u => u._id)));
  const [saving,   setSaving]   = useState(false);
  const [loadingM, setLoadingM] = useState(false);
  const ref = useRef(null);

  useEffect(() => { setSelected(new Set((issue.assignedTo ?? []).map(u => u._id))); }, [issue.assignedTo]);
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const openPicker = async () => {
    if (!isOwner) return;
    setOpen(true);
    if (members.length) return;
    setLoadingM(true);
    try {
      const { data: proj } = await api.get(`/projects/${projectId}`);
      const seen = new Set();
      const all = [...(proj.members ?? []), ...(proj.assignedTeam?.members?.map(m => m.user).filter(Boolean) ?? [])]
        .filter(u => { if (!u?._id || seen.has(u._id.toString())) return false; seen.add(u._id.toString()); return true; });
      setMembers(all);
    } catch { toast.error("Failed to load members"); }
    finally { setLoadingM(false); }
  };

  const toggle = uid => setSelected(prev => { const n = new Set(prev); n.has(uid) ? n.delete(uid) : n.add(uid); return n; });

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put(`/issues/${issue._id}/assign`, { userIds: [...selected] });
      onUpdate(data); setOpen(false); toast.success("Assignees updated");
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const assigned = issue.assignedTo ?? [];

  return (
    <div ref={ref} className="relative z-10">
      <div className="flex items-center justify-between mb-2">
        <SLabel>Assigned to</SLabel>
        {isOwner && (
          <button onClick={openPicker} className="text-indigo-400 hover:text-indigo-300 font-mono text-[9px] uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors">
            <UserPlus size={10} />{assigned.length > 0 ? "edit" : "assign"}
          </button>
        )}
      </div>

      {assigned.length === 0 ? (
        <div onClick={isOwner ? openPicker : undefined} className={`bg-white/[0.02] border border-dashed border-white/10 rounded-lg p-3 text-center transition-colors ${isOwner ? "cursor-pointer hover:bg-white/[0.04] hover:border-white/20" : ""}`}>
          <span className="font-mono text-[10px] text-zinc-500">unassigned</span>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          {assigned.map(u => (
            <div key={u._id} className="bg-white/[0.03] border border-white/5 rounded-lg p-2.5 flex items-center gap-3 hover:bg-white/[0.05] hover:border-white/10 transition-colors">
              <Avatar name={u.name || u.email} userId={u._id ?? ""} avatar={u.avatar} size={24} />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-zinc-200 truncate">{u.name || "Unknown"}</p>
                <p className="text-[10px] text-zinc-500 font-mono truncate">{u.email}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
         <div className="absolute top-[calc(100%+6px)] left-0 right-0 z-[999] bg-zinc-950 border border-white/10 rounded-xl overflow-hidden shadow-2xl p-1">
          <div className="flex items-center justify-between p-2.5 border-b border-white/5 bg-white/[0.02]">
            <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-widest font-medium">select assignees</span>
            <button onClick={() => setOpen(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors"><X size={14} /></button>
          </div>
          <div className="max-h-[220px] overflow-y-auto p-1.5">
            {loadingM ? (
              <div className="p-4 flex justify-center"><Spinner size={16} className="text-indigo-500" /></div>
            ) : members.length === 0 ? (
                <div className="p-4 text-center text-xs text-zinc-500 font-mono">No team members available</div>
            ) : members.map(m => {
              const checked = selected.has(m._id);
              return (
                <button key={m._id} onClick={() => toggle(m._id)} className={`w-full flex items-center gap-3 p-2 rounded-lg text-left cursor-pointer transition-colors ${checked ? "bg-indigo-500/10" : "hover:bg-white/5"}`}>
                  <Avatar name={m.name || m.email} userId={m._id} avatar={m.avatar} size={22} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-medium text-zinc-200 truncate">{m.name || m.email}</p>
                    <p className="text-[10px] text-zinc-500 font-mono truncate">{m.email}</p>
                  </div>
                  <div className={`w-4 h-4 rounded border ${checked ? "bg-indigo-500 border-indigo-500 text-white" : "border-zinc-700 bg-transparent"} flex items-center justify-center transition-all`}>
                    {checked && <Check size={10} strokeWidth={3} />}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="flex gap-2 p-2.5 border-t border-white/5 bg-white/[0.02]">
            <button onClick={() => setOpen(false)} className="flex-1 py-1.5 rounded-md border border-white/10 text-xs font-mono text-zinc-400 hover:text-zinc-200 hover:bg-white/5 cursor-pointer transition-colors">cancel</button>
            <button onClick={handleSave} disabled={saving} className="flex-1 py-1.5 rounded-md bg-indigo-500 text-white text-xs font-mono font-medium hover:bg-indigo-600 cursor-pointer transition-colors disabled:opacity-50">
              {saving ? "saving…" : `save (${selected.size})`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── COMMIT REF ──────────────────────────────────────────
function CommitRef({ issueId }) {
  const [copied, setCopied] = useState(null);
  const sid = shortId(issueId);

  const copy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div>
      <SLabel>Commit reference</SLabel>
      <div className="bg-white/[0.03] border border-white/5 rounded-lg p-2.5 mb-1.5 transition-colors hover:border-white/10">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[17px] font-bold text-zinc-300 tracking-[3px]">{sid}</span>
          <button onClick={() => copy(sid, "id")}
            className={`flex items-center gap-1 text-[10px] px-2 py-1 rounded-md font-mono transition-all ${
              copied === "id" ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" : "bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20"
            }`}>
            {copied === "id" ? <><Check size={9} /> copied</> : <><Copy size={9} /> copy</>}
          </button>
        </div>
        <span className="font-mono text-[9px] text-zinc-500 block mt-1">use in commit messages</span>
      </div>
      {[{ k: "fixes", desc: "links, keeps status" }, { k: "ref", desc: "links, keeps status" }, { k: "closes", desc: "links + moves to done" }].map(({ k, desc }) => (
        <div key={k} className="mb-1.5">
          <button onClick={() => copy(`${k}: ${sid}`, k)}
            className={`w-full flex items-center justify-between px-2.5 py-2 bg-white/[0.02] border rounded-md text-left cursor-pointer transition-colors ${
              copied === k ? "border-white/20 bg-white/[0.05]" : "border-white/5 hover:border-white/10 hover:bg-white/[0.04]"
            }`}>
            <span className="font-mono text-[11px] text-zinc-300">
              <span className="text-zinc-200">{k}:</span> <span className="text-zinc-500">{sid}</span>
            </span>
            <span className="font-mono text-[9px] text-zinc-500">{desc}</span>
          </button>
          <span className="font-mono text-[8.5px] text-zinc-600 block mt-1 pl-1">
            git commit -m '{k}: {sid} your message here'
          </span>
        </div>
      ))}
      <div className="mt-2 p-2 bg-white/[0.02] border border-white/5 rounded-md">
        <span className="font-mono text-[8.5px] text-zinc-600 block leading-relaxed">
          💡 Just mentioning the ID anywhere in the commit links it! <br/>
          <span className="text-zinc-400">git commit -m "added {sid} feature"</span>
        </span>
      </div>
    </div>
  );
}

// ─── DIVIDER ─────────────────────────────────────────────
const Div = () => <div className="h-px bg-white/5 my-0.5 w-full" />;

// ─── MAIN PAGE ───────────────────────────────────────────
export default function IssueDetailPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { user: currentUser } = useAuth();

  const [issue,          setIssue]          = useState(null);
  const [project,        setProject]        = useState(null);
  const [comments,       setComments]       = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [commentText,    setCommentText]    = useState("");
  const [submitting,     setSubmitting]     = useState(false);
  const [deletingId,     setDeletingId]     = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingType,   setUpdatingType]   = useState(false);
  const [isOwner,        setIsOwner]        = useState(false);

  const bottomRef   = useRef(null);
  const textareaRef = useRef(null);

  const [showSuggestions,  setShowSuggestions]  = useState(false);
  const [suggestions,      setSuggestions]      = useState([]);
  const [suggestionType,   setSuggestionType]   = useState(null);
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [mentionQuery,     setMentionQuery]     = useState("");
  const [mentions,         setMentions]         = useState([]);
  const [projectMembers,   setProjectMembers]   = useState([]);
  const [highlightedSha,   setHighlightedSha]   = useState(null);
  const [chatMessages,     setChatMessages]     = useState([]);
  const [aiLoading,        setAiLoading]        = useState(false);
  const [showAiPanel,      setShowAiPanel]      = useState(false);
  const [chatInput,        setChatInput]        = useState("");
  const chatScrollRef = useRef(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, aiLoading]);

  useEffect(() => {
    if (!project) return;
    const seen = new Set();
    const all = [...(project.members ?? []), ...(project.assignedTeam?.members?.map(m => m.user).filter(Boolean) ?? [])]
      .filter(u => { if (!u?._id || seen.has(u._id.toString())) return false; seen.add(u._id.toString()); return true; });
    setProjectMembers(all);
  }, [project]);

  const handleCommentChange = (e) => {
    const val = e.target.value;
    setCommentText(val);
    const cursor = e.target.selectionStart;
    const textBefore = val.slice(0, cursor);
    const atMatch = textBefore.match(/@(\w*)$/);
    if (atMatch) {
      const query = atMatch[1].toLowerCase();
      setMentionQuery(query);
      setSuggestionType("@");
      const filtered = projectMembers.filter(m => (m.name || m.email).toLowerCase().includes(query));
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
      setActiveSuggestion(0);
      return;
    }
    const hashMatch = textBefore.match(/#(\w*)$/);
    if (hashMatch && issue.commits?.length > 0) {
      const query = hashMatch[1].toLowerCase();
      setSuggestionType("#");
      const filtered = issue.commits.filter(c => c.message?.toLowerCase().includes(query) || c.sha?.includes(query));
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
      setActiveSuggestion(0);
      return;
    }
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const insertSuggestion = (item) => {
    const cursor = textareaRef.current?.selectionStart || commentText.length;
    const textBefore = commentText.slice(0, cursor);
    const textAfter = commentText.slice(cursor);
    if (suggestionType === "@") {
      const fullName = item.name || item.email;
      const replaced = textBefore.replace(/@\w*$/, `@[${fullName}] `);
      setCommentText(replaced + textAfter);
      setMentions(prev => [...prev, item._id]);
    } else {
      const replaced = textBefore.replace(/#\w*$/, `#${item.sha?.slice(0, 7)} `);
      setCommentText(replaced + textAfter);
    }
    setShowSuggestions(false);
    setSuggestions([]);
    textareaRef.current?.focus();
  };

  const handleCommentKeyDown = (e) => {
    if (showSuggestions) {
      if (e.key === "ArrowDown") { e.preventDefault(); setActiveSuggestion(i => Math.min(i + 1, suggestions.length - 1)); return; }
      if (e.key === "ArrowUp")   { e.preventDefault(); setActiveSuggestion(i => Math.max(i - 1, 0)); return; }
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); insertSuggestion(suggestions[activeSuggestion]); return; }
      if (e.key === "Escape") { setShowSuggestions(false); return; }
    }
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
  };

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const [{ data: iss }, { data: cmts }] = await Promise.all([
          api.get(`/issues/single/${id}`),
          api.get(`/comments/${id}`),
        ]);
        setIssue(iss);
        setComments(cmts);
        if (currentUser) {
          const { data: proj } = await api.get(`/projects/${iss.project}`);
          setProject(proj);
          const ownerId = proj.owner?._id ?? proj.owner;
          setIsOwner(ownerId?.toString() === currentUser._id?.toString());
        }
      } catch { toast.error("Failed to load issue"); }
      finally { setLoading(false); }
    })();
  }, [id, currentUser]);

  useEffect(() => {
    if (!id) return;
    const socket = io(
      process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "http://localhost:5000",
      { transports: ["websocket"] }
    );
    
    socket.on("connect", () => {
      socket.emit("joinIssue", id);
    });

    socket.on("newComment", (newComment) => {
      setComments(prev => {
        if (prev.some(c => c._id === newComment._id)) return prev;
        return [...prev, newComment];
      });
    });

    socket.on("deleteComment", (commentId) => {
      setComments(prev => prev.filter(c => c._id !== commentId));
    });

    socket.on("issueUpdated", (updatedIssue) => {
      setIssue(updatedIssue);
    });

    return () => {
      socket.emit("leaveIssue", id);
      socket.disconnect();
    };
  }, [id]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [comments]);

  const handleStatusChange = async newStatus => {
    setUpdatingStatus(true);
    try {
      const { data } = await api.put(`/issues/${id}`, { status: newStatus });
      setIssue(p => ({ ...p, status: data.status }));
      toast.success(`Status → ${newStatus}`);
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setUpdatingStatus(false); }
  };

  const handleTypeChange = async newType => {
    setUpdatingType(true);
    try {
      const { data } = await api.put(`/issues/${id}`, { type: newType });
      setIssue(p => ({ ...p, type: data.type }));
      toast.success(`Type → ${newType}`);
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setUpdatingType(false); }
  };

  const handleSubmit = async () => {
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/comments/${id}`, { text: commentText.trim(), mentions });
      setComments(prev => {
        if (prev.some(c => c._id === data._id)) return prev;
        return [...prev, data];
      });
      setCommentText("");
      setMentions([]);
      if (textareaRef.current) { textareaRef.current.style.height = "auto"; textareaRef.current.focus(); }
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async commentId => {
    setDeletingId(commentId);
    try {
      await api.delete(`/comments/${commentId}`);
      setComments(p => p.filter(c => c._id !== commentId));
      toast.success("Deleted");
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setDeletingId(null); }
  };

  const handleAiClick = async () => {
    if (!showAiPanel) {
      setShowAiPanel(true);
      if (chatMessages.length === 0) {
        setAiLoading(true);
        try {
          const { data } = await api.post(`/issues/${id}/summarize`);
          setChatMessages([{ role: "bot", type: "summary", data }]);
        } catch (err) {
          toast.error("AI analysis failed");
          setShowAiPanel(false);
        } finally {
          setAiLoading(false);
        }
      }
    } else {
      setShowAiPanel(false);
    }
  };

  const handleSendChat = async () => {
    if (!chatInput.trim() || aiLoading) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    const newMsgs = [...chatMessages, { role: "user", text: userMsg }];
    setChatMessages([...newMsgs]);
    setAiLoading(true);
    try {
      const history = newMsgs.filter(m => m.type !== "summary").map(m => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text
      }));
      const summaryMsg = newMsgs.find(m => m.type === "summary");
      if (summaryMsg) {
        history.unshift({
          role: "assistant",
          content: `Here was my initial analysis: Summary: ${summaryMsg.data.summary}, Root Cause: ${summaryMsg.data.rootCause}, Suggested Fix: ${summaryMsg.data.suggestedFix}.`
        });
      }
      const { data } = await api.post(`/issues/${id}/chat`, { message: userMsg, history });
      setChatMessages((prev) => [...prev, { role: "bot", text: data.reply }]);
    } catch (err) {
      toast.error("Failed to get response");
    } finally {
      setAiLoading(false);
    }
  };

  const shell = content => (
    <ProtectedRoute>
      <div className="fixed inset-0 flex overflow-hidden pt-[60px] bg-black text-zinc-200 font-sans antialiased">
        <Sidebar />{content}
      </div>
    </ProtectedRoute>
  );

  if (loading) return shell(
    <main className="flex-1 flex items-center justify-center">
      <Spinner size={24} className="text-zinc-500" />
    </main>
  );

  if (!issue) return shell(
    <main className="flex-1 flex flex-col items-center justify-center gap-2.5">
      <Bug size={32} className="text-zinc-700" />
      <span className="font-mono text-[11px] text-zinc-500">issue not found</span>
      <button onClick={() => router.back()} className="font-mono text-[10px] text-indigo-500 hover:text-indigo-400 transition-colors">← go back</button>
    </main>
  );

  const pKey  = issue.priority ? issue.priority.charAt(0).toUpperCase() + issue.priority.slice(1).toLowerCase() : "Medium";
  const pConf = PRIORITY[pKey]        ?? PRIORITY.Medium;
  const sConf = STATUS[issue.status]  ?? STATUS["Todo"];
  const tConf = TYPE_CFG[issue.type]  ?? TYPE_CFG.Bug;
  const sid   = shortId(issue._id);

  return shell(
    <main className="flex-1 min-w-0 flex flex-col h-full overflow-hidden animate-in fade-in duration-300">

      {/* ── breadcrumb / topbar ── */}
      <div className="shrink-0 flex items-center gap-2 px-6 py-3 border-b border-white/5 bg-black/60 backdrop-blur-xl z-20 sticky top-0">
        <button onClick={() => router.back()}
          className="flex items-center gap-1.5 bg-transparent border-none text-zinc-500 text-[11px] font-mono cursor-pointer transition-colors p-0 hover:text-zinc-400">
          <ArrowLeft size={11} /> back
        </button>
        <span className="text-zinc-800">/</span>
        <span className="font-mono text-[11px] text-zinc-500 overflow-hidden text-ellipsis whitespace-nowrap flex-1">{issue.title}</span>
        <span className="font-mono text-[10px] font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-md shrink-0 tracking-wider">
          {sid}
        </span>
        <button
          onClick={handleAiClick}
          disabled={aiLoading && chatMessages.length === 0}
          className={`flex items-center gap-1.5 text-[11px] font-mono px-3 py-1.5 rounded-md transition-all cursor-pointer shrink-0 ${
            showAiPanel
              ? "bg-indigo-500/15 border border-indigo-500/30 text-indigo-300"
              : "bg-white/[0.04] border border-white/10 text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-300 hover:border-white/15"
          }`}
        >
          {aiLoading && chatMessages.length === 0 ? <Spinner size={10} /> : <Sparkles size={12} />}
          {aiLoading && chatMessages.length === 0 ? "Analyzing…" : showAiPanel ? "Close AI" : "Ask AI"}
        </button>
      </div>

      {/* ── Floating AI Panel ── */}
      {showAiPanel && (
        <div
          className="fixed top-15 right-0 w-[380px] h-[900px] max-h-[calc(100vh-65px)] z-[100] bg-black border border-white/[0.08] rounded-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-300"
          style={{ boxShadow: "0 10px 40px -10px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.05) inset" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06] shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-white/[0.06] border border-white/[0.1] flex items-center justify-center shrink-0">
                <Sparkles size={12} className="text-zinc-300" />
              </div>
              <span className="text-[11px] font-semibold text-zinc-300 font-mono uppercase tracking-widest">
                AI Assistant
              </span>
            </div>
            <button
              onClick={() => setShowAiPanel(false)}
              className="p-1 rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={chatScrollRef}
            className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 custom-scrollbar scroll-smooth"
          >
            {chatMessages.length === 0 && aiLoading ? (
              <div className="flex items-center gap-2.5 m-auto text-zinc-500">
                <Spinner size={14} />
                <span className="text-xs font-mono">Analyzing issue…</span>
              </div>
            ) : chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex animate-in fade-in slide-in-from-bottom-1 duration-200 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "bot" && (
                  <div className="w-5 h-5 rounded-md shrink-0 bg-white/[0.06] border border-white/[0.1] flex items-center justify-center mr-2.5 mt-0.5">
                    <Sparkles size={10} className="text-zinc-400" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 text-[13px] leading-relaxed font-sans ${
                    msg.role === "user"
                      ? "bg-white/[0.08] text-zinc-100 rounded-[12px_12px_4px_12px] border border-white/[0.1]"
                      : msg.type === "summary"
                      ? "w-full bg-white/[0.03] text-zinc-300 rounded-[4px_12px_12px_12px] border border-white/[0.06]"
                      : "bg-white/[0.03] text-zinc-300 rounded-[4px_12px_12px_12px] border border-white/[0.06]"
                  }`}
                >
                  {msg.type === "summary" ? (
                    <div className="flex flex-col gap-3">
                      <div>
                        <span className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest block mb-1.5">Summary</span>
                        <p className="m-0 text-[12.5px] text-zinc-200 leading-relaxed">{msg.data.summary}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="bg-white/[0.03] border border-white/[0.06] rounded-lg p-3">
                          <span className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest block mb-1.5">Root Cause</span>
                          <p className="m-0 text-[11.5px] text-zinc-300 leading-relaxed">{msg.data.rootCause}</p>
                        </div>
                        <div className="bg-white/[0.03] border border-white/[0.06] rounded-lg p-3">
                          <span className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest block mb-1.5">Fix</span>
                          <p className="m-0 text-[11.5px] text-zinc-300 leading-relaxed">{msg.data.suggestedFix}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-0.5">
                        <span className="text-[10px] font-mono px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/[0.08] text-zinc-300">
                          {msg.data.severity?.toLowerCase()} severity
                        </span>
                        <span className="text-[10px] font-mono px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/[0.08] text-zinc-300">
                          {msg.data.estimatedEffort}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                  )}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {chatMessages.length > 0 && aiLoading && (
              <div className="flex justify-start">
                <div className="w-5 h-5 rounded-md shrink-0 bg-white/[0.06] border border-white/[0.1] flex items-center justify-center mr-2.5 mt-0.5">
                  <Sparkles size={10} className="text-zinc-400" />
                </div>
                <div className="bg-white/[0.03] border border-white/5 rounded-[4px_12px_12px_12px] px-3.5 py-2.5 flex items-center gap-2">
                  <Spinner size={12} className="text-zinc-500" />
                  <span className="text-[11px] font-mono text-zinc-500">thinking…</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="shrink-0 p-3 pt-2 border-t border-white/[0.06]">
            <div className="flex items-end gap-2 bg-white/[0.03] border border-white/[0.08] focus-within:border-white/20 focus-within:bg-white/[0.04] rounded-xl p-1.5 pl-3 transition-all duration-300">
              <textarea
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendChat(); }
                }}
                placeholder="Ask anything about this issue…"
                className="flex-1 bg-transparent border-none outline-none text-zinc-200 text-[13px] leading-relaxed resize-none max-h-[88px] overflow-y-auto font-sans placeholder:text-zinc-600 py-1.5 custom-scrollbar"
                rows={1}
                onInput={e => { e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 88) + "px"; }}
              />
              <button
                onClick={handleSendChat}
                disabled={!chatInput.trim() || aiLoading}
                className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-all duration-300 ${
                  chatInput.trim() && !aiLoading ? "bg-white text-black hover:bg-zinc-200" : "bg-white/5 text-zinc-600 cursor-not-allowed"
                }`}
              >
                <Send size={13} />
              </button>
            </div>
            <p className="text-center mt-2 mb-0 font-mono text-[9px] text-zinc-500">
              AI can make mistakes · use judgment
            </p>
          </div>
        </div>
      )}

      {/* ── 2-col layout ── */}
      <div className="flex-1 min-h-0 flex overflow-hidden max-md:!flex-col max-md:!overflow-y-auto">

        {/* ─── LEFT: main content ─── */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden max-md:!contents">

          {/* issue header */}
          <div className="shrink-0 px-7 pt-6 pb-5 border-b border-white/5 animate-in fade-in slide-in-from-bottom-2 duration-500 max-md:!order-1 max-md:!px-5 max-md:!pt-4 max-md:!pb-4 max-md:!border-none">

            {/* badge row */}
            <div className="flex items-center flex-wrap gap-1.5 mb-3">
              <span className={`inline-flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1 rounded-md font-medium tracking-wide whitespace-nowrap shrink-0 ${tConf.bg} border ${tConf.border} ${tConf.color}`}>
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${tConf.dot}`} /> {tConf.label}
              </span>
              <span className={`inline-flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1 rounded-md font-medium tracking-wide whitespace-nowrap shrink-0 ${pConf.bg} ${pConf.color} border border-white/[0.08]`}>
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${pConf.dot}`} />
                {issue.priority}
              </span>
              <span className={`inline-flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1 rounded-md font-medium tracking-wide whitespace-nowrap shrink-0 ${sConf.bg} border ${sConf.border} ${sConf.text}`}>
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${sConf.dot}`} />
                {sConf.label}
              </span>
              {project?.github?.repoFullName && (
                <a href={project.github.repoUrl} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1 rounded-md font-medium tracking-wide whitespace-nowrap shrink-0 bg-white/[0.04] border border-white/[0.08] text-zinc-400 no-underline hover:bg-white/[0.08] transition-colors">
                  <Github size={9} /> {project.github.repoFullName}
                </a>
              )}
            </div>

            <h1 className="m-0 mb-2 text-xl font-semibold text-zinc-200 leading-snug tracking-tight font-sans">
              {issue.title}
            </h1>
            <p className="m-0 font-mono text-[10px] text-zinc-500 flex items-center gap-1.5">
              <Clock size={9} />
              {rel(issue.createdAt)} · {new Date(issue.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </p>

            {issue.description ? (
              <div className="mt-4 bg-[#111] border border-white/5 rounded-xl p-4 shadow-sm shrink-0">
                <p className="m-0 text-[13px] text-zinc-300 leading-relaxed whitespace-pre-wrap font-sans">{issue.description}</p>
              </div>
            ) : (
              <p className="mt-3 mb-0 font-mono text-[10px] text-zinc-600 italic shrink-0">no description</p>
            )}
          </div>

          <div className="flex-1 flex min-h-0 gap-6 py-6 pl-7 pb-8 pr-3 max-md:!order-3 max-md:!flex-col max-md:!px-5 max-md:!py-6 max-md:!gap-8">
            {/* linked commits */}
            {(issue.commits?.length > 0) && (
              <div className="w-[300px] shrink-0 border-r border-white/5 pr-6 flex flex-col min-h-0 max-md:!w-full max-md:!border-r-0 max-md:!pr-0 max-md:!border-b max-md:!pb-6 max-md:!overflow-visible">
                <span className="shrink-0 font-mono text-[9px] text-zinc-500 uppercase tracking-widest font-medium flex items-center gap-1.5 mb-2.5">
                  <Github size={9} />linked commits ({issue.commits?.length || 0})
                </span>
                <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-4">
                  <div className="flex flex-col gap-1.5">
                    {issue.commits.map((c, i) => (
                      <a key={c.sha || i} href={c.url} target="_blank" rel="noopener noreferrer"
                        className="group flex items-center gap-2.5 p-2.5 rounded-lg no-underline transition-all"
                        style={{
                          background: highlightedSha && c.sha?.startsWith(highlightedSha)
                            ? "rgba(74,222,128,0.08)" : "rgba(255,255,255,0.02)",
                          border: highlightedSha && c.sha?.startsWith(highlightedSha)
                            ? "1px solid rgba(74,222,128,0.3)" : "1px solid rgba(255,255,255,0.05)",
                        }}>
                        <Github size={12} className="text-zinc-500 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="m-0 text-xs text-zinc-300 overflow-hidden text-ellipsis whitespace-nowrap">{c.message}</p>
                          <p className="m-0 mt-0.5 font-mono text-[10px] text-zinc-500">
                            {c.sha?.slice(0, 7)}{c.author && ` · ${c.author}`}
                          </p>
                        </div>
                        <ExternalLink size={10} className="text-zinc-600 shrink-0 group-hover:text-zinc-400 transition-colors" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── comments area ── */}
            <div className="flex-1 flex flex-col min-w-0 pr-4">
              <div className="shrink-0 flex items-center gap-2 mb-4">
                <MessageSquare size={12} className="text-zinc-600" />
                <span className="text-xs font-medium text-zinc-300 font-sans">Messages</span>
                <span className="font-mono text-[10px] text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-px rounded-md">{comments.length}</span>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 mb-4 pb-2 max-md:!overflow-visible">
                {comments.length === 0 ? (
                  <div className="text-center py-8 border border-dashed border-white/5 rounded-xl bg-white/[0.01]">
                    <MessageSquare size={18} className="text-zinc-800 mx-auto mb-2 block" />
                    <span className="font-mono text-[10px] text-zinc-600">no messages yet</span>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    {comments.map((comment, idx) => {
                      const name = comment.user?.name || comment.user?.email || "Unknown";
                      const isOwn = currentUser?._id === comment.user?._id;
                      const prevSameUser = idx > 0 && comments[idx - 1].user?._id === comment.user?._id;
                      return (
                        <div key={comment._id} className={`group/comment flex items-start gap-3 ${prevSameUser ? "pl-[34px]" : "mt-4"}`}>
                          {!prevSameUser && <Avatar name={name} userId={comment.user?._id ?? ""} avatar={comment.user?.avatar} size={22} />}
                          <div className="flex-1 min-w-0 flex items-start gap-4 justify-between">
                            <div className="flex-1 min-w-0">
                              {!prevSameUser && <div className="text-[11px] font-medium text-zinc-300 mb-0.5">{name}</div>}
                              <p className="m-0 text-[13px] text-zinc-200 leading-relaxed font-sans whitespace-pre-wrap">
                                {renderCommentText(comment.text, (sha) => {
                                  setHighlightedSha(sha);
                                  setTimeout(() => setHighlightedSha(null), 2000);
                                })}
                              </p>
                            </div>
                            <div className={`shrink-0 flex items-center gap-2 text-zinc-500 transition-opacity ${isOwn ? "opacity-50 group-hover/comment:opacity-100" : "opacity-50"}`}>
                              <span className="font-mono text-[9px] whitespace-nowrap">{rel(comment.createdAt)}</span>
                              {isOwn && (
                                <button onClick={() => handleDelete(comment._id)} disabled={deletingId === comment._id}
                                  className="w-5 h-5 rounded-md flex items-center justify-center hover:text-red-400 hover:bg-red-500/10 transition-colors">
                                  {deletingId === comment._id ? <Spinner size={10} className="text-red-400" /> : <Trash2 size={11} />}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={bottomRef} className="h-2" />
                  </div>
                )}
              </div>

              {/* ── comment input ── */}
              <div className="shrink-0 bg-transparent rounded-xl mt-auto relative">
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute bottom-full mb-2 left-0 right-0 bg-zinc-950 border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50">
                    {suggestions.map((s, i) => (
                      <button key={s._id || s.sha} onClick={() => insertSuggestion(s)}
                        className={`w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-white/5 transition-colors ${i === activeSuggestion ? "bg-white/5" : ""}`}>
                        {suggestionType === "@" ? (
                          <>
                            <div style={{ width: 22, height: 22, borderRadius: "50%", background: avatarGrad(s._id), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                              {initials(s.name || s.email)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[12px] text-zinc-200 font-medium truncate">{s.name || s.email}</p>
                              <p className="text-[10px] text-zinc-500 font-mono truncate">{s.email}</p>
                            </div>
                          </>
                        ) : (
                          <>
                            <Github size={12} className="text-zinc-500 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-[12px] text-zinc-200 font-mono truncate">{s.message}</p>
                              <p className="text-[10px] text-zinc-500 font-mono">{s.sha?.slice(0, 7)} · {s.author}</p>
                            </div>
                          </>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-end gap-2 bg-white/[0.02] border border-white/5 focus-within:border-indigo-500/50 focus-within:bg-indigo-500/[0.02] focus-within:ring-1 focus-within:ring-indigo-500/20 rounded-xl p-1.5 pl-3 transition-all duration-300">
                  <textarea
                    ref={textareaRef}
                    value={commentText}
                    onChange={handleCommentChange}
                    onKeyDown={handleCommentKeyDown}
                    rows={1}
                    placeholder="Write a message… @ mention · # commit"
                    className="flex-1 bg-transparent border-none outline-none text-zinc-200 text-[13px] leading-relaxed resize-none max-h-[88px] overflow-y-auto font-sans placeholder:text-zinc-600 placeholder:text-start py-1 custom-scrollbar"
                    onInput={e => { e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 88) + "px"; }}
                  />
                  <button onClick={handleSubmit} disabled={!commentText.trim() || submitting}
                    className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 ${
                      commentText.trim() ? "bg-indigo-500 hover:bg-indigo-600 text-white shadow-md shadow-indigo-500/20" : "bg-white/5 text-zinc-600 cursor-not-allowed"
                    }`}>
                    {submitting ? <Spinner size={12} className="text-white" /> : <Send size={13} />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── RIGHT SIDEBAR ─── */}
        <div className="w-[260px] shrink-0 border-l border-white/5 overflow-y-auto px-4 py-5 flex flex-col gap-5 bg-black isolate max-md:!order-2 max-md:!w-full max-md:!border-l-0 max-md:!border-y max-md:!bg-white/[0.01] max-md:!px-5 max-md:!py-6 max-md:!overflow-visible max-md:!grid max-md:!grid-cols-2 max-md:!gap-x-4 max-md:!gap-y-6">

          <div className="max-md:!order-1">
            <TypeSelector current={issue.type || "Bug"} onChange={handleTypeChange} updating={updatingType} />
          </div>
          <div className="max-md:!hidden">
            <Div />
          </div>
          <div className="max-md:!order-3">
            <StatusSelector current={issue.status || "Todo"} onChange={handleStatusChange} updating={updatingStatus} />
          </div>

          <div className="max-md:!order-2">
            <SLabel>Priority</SLabel>
            <div className="inline-flex items-center gap-2 bg-white/[0.03] border border-white/5 rounded-lg px-2.5 py-1.5 shadow-sm max-md:!w-full">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${pConf.dot}`} />
              <span className={`text-xs font-medium font-sans ${pConf.color}`}>{issue.priority}</span>
            </div>
          </div>

          <div className="max-md:!hidden">
            <Div />
          </div>

          <div className="max-md:!col-span-2 max-md:!order-7">
            <SLabel>GitHub repository</SLabel>
            {project?.github?.repoFullName ? (
              <a href={project.github.repoUrl} target="_blank" rel="noopener noreferrer"
                className="group flex items-center gap-2 p-2.5 bg-white/[0.03] border border-white/5 rounded-lg text-zinc-300 no-underline transition-all hover:bg-white/[0.05] hover:border-white/10">
                <Github size={14} className="text-zinc-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="m-0 text-[11px] font-sans overflow-hidden text-ellipsis whitespace-nowrap">{project.github.repoFullName}</p>
                  <p className="m-0 mt-0.5 font-mono text-[9px] text-emerald-400 flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-emerald-400 inline-block" />connected
                  </p>
                </div>
                <ExternalLink size={11} className="text-zinc-600 shrink-0 group-hover:text-zinc-400 transition-colors" />
              </a>
            ) : (
              <div className="bg-[#111] border border-dashed border-white/10 rounded-lg p-3 text-center">
                <Github size={14} className="text-zinc-700 mx-auto mb-1.5 block" />
                <span className="font-mono text-[9px] text-zinc-500">no repo connected</span>
                {isOwner && project?._id && (
                  <button onClick={() => router.push(`/projects/${project._id}/settings`)}
                    className="mt-2.5 mx-auto flex items-center justify-center gap-1.5 text-[10px] px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/10 text-zinc-400 font-mono cursor-pointer hover:bg-white/[0.08] hover:text-zinc-300 transition-all">
                    <Link2 size={9} /> connect
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="max-md:!col-span-2 max-md:!hidden">
            <Div />
          </div>
          <div className="max-md:!col-span-2 max-md:!order-8">
            <CommitRef issueId={issue._id} />
          </div>
          <div className="max-md:!col-span-2 max-md:!hidden">
            <Div />
          </div>

          <div className="max-md:!order-6">
            <SLabel>Reported by</SLabel>
            {issue.createdBy ? (
              <div className="flex items-center gap-2.5 p-2 bg-white/[0.03] border border-white/5 rounded-lg">
                <Avatar name={issue.createdBy.name || issue.createdBy.email} userId={issue.createdBy._id ?? ""} avatar={issue.createdBy.avatar} size={26} />
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-[11px] font-medium text-zinc-200 m-0 overflow-hidden text-ellipsis whitespace-nowrap">{issue.createdBy.name || "Unknown"}</p>
                  <p className="font-mono text-[9px] text-zinc-500 m-0 mt-0.5 overflow-hidden text-ellipsis whitespace-nowrap">{issue.createdBy.email}</p>
                </div>
              </div>
            ) : (
              <span className="font-mono text-[10px] text-zinc-600 italic">unknown</span>
            )}
          </div>

          <div className="max-md:!order-5">
            <AssigneePicker issue={issue} projectId={issue.project} isOwner={isOwner} onUpdate={setIssue} />
          </div>

          <div className="max-md:!order-4">
            <SLabel>Due date</SLabel>
            {isOwner ? (
              <div className="relative group">
                <input type="date"
                
                  value={issue.dueDate ? new Date(issue.dueDate).toISOString().split("T")[0] : ""}
                  onChange={async e => {
                    try {
                      const { data } = await api.put(`/issues/${issue._id}`, { dueDate: e.target.value || null });
                      setIssue(p => ({ ...p, dueDate: data.dueDate }));
                      toast.success("Due date updated");
                    } catch { toast.error("Failed"); }
                  }}
                  className="w-full bg-[#111] border  border-white/10 rounded-lg px-3 py-2 text-zinc-300 text-xs outline-none font-sans transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 [color-scheme:dark]"
                />
              </div>
            ) : issue.dueDate ? (
              <div className="flex items-center gap-2.5">
                <span className={`font-mono text-[11px]  ${new Date(issue.dueDate) < new Date() && issue.status !== "Done" ? "text-red-400" : "text-zinc-400"}`}>
                  {new Date(issue.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
                {new Date(issue.dueDate) < new Date() && issue.status !== "Done" && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-mono tracking-widest bg-red-500/10 text-red-400 border border-red-500/20">
                    overdue
                  </span>
                )}
              </div>
            ) : (
              <span className="font-mono text-[10px] text-zinc-600 italic">no due date</span>
            )}
          </div>

          <div className="max-md:!col-span-2 max-md:!hidden">
            <Div />
          </div>

          <div className="flex flex-col gap-3 max-md:!order-9 max-md:!col-span-2 max-md:!flex-row max-md:!justify-between max-md:!items-center max-md:!bg-white/[0.02] max-md:!p-3 max-md:!border max-md:!border-white/5 max-md:!rounded-lg">
            <div>
              <SLabel>Created</SLabel>
              <span className="font-mono text-[11px] text-zinc-500">
                {new Date(issue.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
            <div>
              <SLabel>Last updated</SLabel>
              <span className="font-mono text-[11px] text-zinc-500">
                {new Date(issue.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}