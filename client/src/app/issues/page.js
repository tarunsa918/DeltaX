"use client";
import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { Bug, ChevronRight, ChevronDown, Search, AlertCircle, X } from "lucide-react";



// ─── DESIGN TOKENS ────────────────────────────────────────
const TYPE_CONFIG = {
  Bug:         { label: "Bug",         color: "text-rose-400",    bg: "bg-rose-500/10",    border: "border-rose-500/20" },
  Feature:     { label: "Feature",     color: "text-violet-400",  bg: "bg-violet-500/10",  border: "border-violet-500/20" },
  Improvement: { label: "Improvement", color: "text-amber-400",   bg: "bg-amber-500/10",   border: "border-amber-500/20" },
  Task:        { label: "Task",        color: "text-sky-400",     bg: "bg-sky-500/10",     border: "border-sky-500/20" },
};

const PRIORITY_CONFIG = {
  Low:    { color: "text-zinc-500",  label: "Low" },
  Medium: { color: "text-indigo-400", label: "Medium" },
  High:   { color: "text-orange-400", label: "High" },
};

const STATUS_CONFIG = {
  "Todo":        { dot: "bg-zinc-600",   label: "Todo",        textColor: "text-zinc-400" },
  "In Progress": { dot: "bg-indigo-400", label: "In Progress", textColor: "text-indigo-400" },
  "Done":        { dot: "bg-emerald-400",label: "Done",        textColor: "text-emerald-400" },
};

const PROJECT_ACCENTS = [
  "bg-indigo-500", "bg-cyan-500", "bg-purple-500", "bg-emerald-500", "bg-rose-500", "bg-orange-500",
];

// ─── DUE DATE ────────────────────────────────────────────
function getDueStatus(dueDate) {
  if (!dueDate) return "none";
  const diff = Math.ceil((new Date(dueDate) - new Date()) / 86400000);
  if (diff < 0) return "overdue";
  if (diff <= 7) return "soon";
  return "ok";
}

function formatDueDate(dueDate) {
  if (!dueDate) return null;
  const diff = Math.ceil((new Date(dueDate) - new Date()) / 86400000);
  if (diff < 0)   return `${Math.abs(diff)}d overdue`;
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  if (diff <= 7)  return `in ${diff}d`;
  return new Date(dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const DUE_STYLE = {
  overdue: { color: "text-red-400",    bg: "bg-red-500/10",     border: "border-red-500/20" },
  soon:    { color: "text-indigo-400", bg: "bg-indigo-500/10",  border: "border-indigo-500/20" },
  ok:      { color: "text-zinc-400",   bg: "bg-white/5",        border: "border-white/10" },
  none:    { color: "text-zinc-600",   bg: "transparent",       border: "border-white/5" },
};

function sortByUrgency(issues) {
  const order = { overdue: 0, soon: 1, ok: 2, none: 3 };
  return [...issues].sort((a, b) => {
    if (a.status === "Done" && b.status !== "Done") return 1;
    if (b.status === "Done" && a.status !== "Done") return -1;
    const da = order[getDueStatus(a.dueDate)] ?? 3;
    const db = order[getDueStatus(b.dueDate)] ?? 3;
    if (da !== db) return da - db;
    if (a.dueDate && b.dueDate) return new Date(a.dueDate) - new Date(b.dueDate);
    return 0;
  });
}

// ─── ATTENTION BANNER ─────────────────────────────────────
function AttentionBanner({ issues, router }) {
  const urgent = issues.filter(i => {
    const s = getDueStatus(i.dueDate);
    return (s === "overdue" || s === "soon") && i.status !== "Done";
  });
  if (!urgent.length) return null;

  return (
    <div className="mb-5 bg-gradient-to-br from-indigo-500/[0.07] to-cyan-500/[0.04] border border-white/10 rounded-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-500 ease-out">
      <div className="px-5 py-3 border-b border-white/[0.08] flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-indigo-500/[0.12] flex items-center justify-center shrink-0">
          <AlertCircle size={14} className="text-indigo-400" strokeWidth={2} />
        </div>
        <div>
          <span className="text-[13px] font-sans font-semibold text-indigo-300 tracking-tight block">
            Needs attention
          </span>
          <span className="text-[12px] font-sans text-zinc-400">
            {urgent.length} issue{urgent.length !== 1 ? "s" : ""} overdue or due within 7 days
          </span>
        </div>
      </div>
      {urgent.map((issue, i) => {
        const dueStatus = getDueStatus(issue.dueDate);
        const ds = DUE_STYLE[dueStatus];
        return (
          <div key={issue._id} className={`flex items-center justify-between px-5 py-3 mx-1.5 rounded-lg cursor-pointer transition-colors hover:bg-white/[0.04] ${i < urgent.length - 1 ? 'border-b border-white/[0.05]' : ''}`}
            onClick={() => router.push(`/issues/${issue._id}`)}
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className={`w-1.5 h-1.5 rounded-full shrink-0 shadow-lg ${dueStatus === "overdue" ? "bg-red-400 shadow-red-500/50" : "bg-indigo-400 shadow-indigo-500/50"}`} />
              <span className="text-[13.5px] text-zinc-200 whitespace-nowrap overflow-hidden text-ellipsis font-sans">{issue.title}</span>
              <span className="text-[12px] text-zinc-500 shrink-0 font-sans">· {issue.projectName}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium font-sans whitespace-nowrap shrink-0 ${ds.color} ${ds.bg} border ${ds.border}`}>
                {formatDueDate(issue.dueDate)}
              </span>
              <ChevronRight size={14} className="text-zinc-600" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── ISSUE ROW ────────────────────────────────────────────
function IssueRow({ issue, router, isLast }) {
  const p = PRIORITY_CONFIG[issue.priority] || PRIORITY_CONFIG.Medium;
  const s = STATUS_CONFIG[issue.status]     || STATUS_CONFIG["Todo"];
  const t = TYPE_CONFIG[issue.type]         || TYPE_CONFIG.Task;
  const dueStatus = getDueStatus(issue.dueDate);
  const ds  = DUE_STYLE[dueStatus];
  const isDone = issue.status === "Done";

  return (
    <div className={`grid grid-cols-[1fr_118px_90px_128px_118px_20px] max-md:!flex max-md:!flex-col max-md:!items-start max-md:!p-4 max-md:!gap-2 items-center px-4 py-3 mx-1 gap-2.5 rounded-xl cursor-pointer transition-colors max-md:relative hover:bg-white/[0.03] ${isLast ? '' : 'border-b border-white/5'} ${isDone ? 'opacity-40' : 'opacity-100'}`}
      onClick={() => router.push(`/issues/${issue._id}`)}
    >
      {/* Title + description */}
      <div className="flex items-start gap-3 min-w-0 max-md:!w-full max-md:!pr-6">
        <div className={`w-1.5 h-1.5 rounded-full shrink-0 mt-2 ${s.dot} ${issue.status === "In Progress" ? "shadow-[0_0_8px_rgba(129,140,248,0.5)]" : ""}`} />
        <div className="min-w-0">
          <p className={`text-[13.5px] font-sans font-medium whitespace-nowrap max-md:whitespace-normal overflow-hidden max-md:line-clamp-2 text-ellipsis leading-snug ${isDone ? "text-zinc-500 line-through" : "text-zinc-200"}`}>
            {issue.title}
          </p>
          {issue.description && (
            <p className="text-[11.5px] text-zinc-500 whitespace-nowrap overflow-hidden text-ellipsis mt-0.5 font-sans font-light">
              {issue.description}
            </p>
          )}
        </div>
      </div>

      <div className="contents max-md:!flex max-md:!flex-wrap max-md:!gap-2 max-md:!w-full max-md:!pl-[18px] max-md:!mt-1">

      {/* Type — centered */}
      <div className="flex justify-center max-md:!inline-flex">
        <span className={`inline-flex items-center px-2.5 py-0.5 max-md:!py-1 max-md:!px-3 rounded-full text-[11.5px] font-medium font-sans whitespace-nowrap shrink-0 ${t.color} ${t.bg} border ${t.border}`}>
          {t.label}
        </span>
      </div>

      {/* Priority — centered */}
      <div className="flex justify-center max-md:!inline-flex max-md:!items-center max-md:!bg-white/[0.03] max-md:!border max-md:!border-white/[0.05] max-md:!rounded-full max-md:!px-3 max-md:!py-1">
        <span className={`text-[12.5px] font-sans font-medium ${p.color} max-md:!text-[11.5px]`}>
          {p.label}
        </span>
      </div>

      {/* Status — centered */}
      <div className="flex justify-center max-md:!inline-flex">
        <span className={`inline-flex items-center px-2.5 py-0.5 max-md:!py-1 max-md:!px-3 rounded-full text-[11.5px] font-medium font-sans whitespace-nowrap shrink-0 ${s.textColor} bg-white/[0.03] border border-white/[0.05]`}>
          {s.label}
        </span>
      </div>

      {/* Due — centered */}
      <div className="flex justify-center max-md:!inline-flex">
        {dueStatus !== "none" ? (
          <span className={`inline-flex items-center px-2.5 py-0.5 max-md:!py-1 max-md:!px-3 rounded-full text-[11.5px] font-medium font-sans whitespace-nowrap shrink-0 ${ds.color} ${ds.bg} border ${ds.border}`}>
            {formatDueDate(issue.dueDate)}
          </span>
        ) : (
          <span className="text-zinc-600 text-[13px] font-sans max-md:hidden">—</span>
        )}
      </div>

      </div>{/* End of mobile contents wrapper */}

      <ChevronRight size={14} className="text-zinc-700 max-md:!absolute max-md:!top-5 max-md:!right-4" />
    </div>
  );
}

// ─── PROJECT SECTION ──────────────────────────────────────
function ProjectSection({ projectName, issues, router, accent }) {
  const [collapsed, setCollapsed] = useState(false);
  const sorted       = sortByUrgency(issues);
  const overdueCount = issues.filter(i => getDueStatus(i.dueDate) === "overdue" && i.status !== "Done").length;
  const soonCount    = issues.filter(i => getDueStatus(i.dueDate) === "soon"    && i.status !== "Done").length;

  return (
    <div className="mb-4 bg-[#0a0a0a] border border-white/[0.08] rounded-[18px] overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Header */}
      <button className="w-full flex items-center justify-between px-5 py-3.5 bg-transparent border-none cursor-pointer hover:bg-white/[0.02] transition-colors"
        onClick={() => setCollapsed(c => !c)}
      >
        <div className="flex items-center gap-3">
          <div className={`w-1 h-4 rounded-sm shrink-0 ${accent} shadow-[0_0_12px_rgba(255,255,255,0.1)]`} />
          <span className="text-[13.5px] font-bold text-white font-sans tracking-tight">{projectName}</span>
          <span className="text-[11px] font-mono text-zinc-400 bg-white/5 px-2 py-0.5 rounded-full border border-white/10">
            {issues.length}
          </span>
          {overdueCount > 0 && (
            <span className="text-[11px] font-sans font-medium text-red-400 bg-red-500/10 px-2.5 py-0.5 rounded-full border border-red-500/20">
              {overdueCount} overdue
            </span>
          )}
          {soonCount > 0 && (
            <span className="text-[11px] font-sans font-medium text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
              {soonCount} due soon
            </span>
          )}
        </div>
        <ChevronDown size={14} className={`text-zinc-500 shrink-0 transition-transform duration-200 ${collapsed ? "-rotate-90" : ""}`} />
      </button>

      {/* Table */}
      {!collapsed && (
        <div className="border-t border-white/5">
          {/* Column headers */}
          <div className="grid grid-cols-[1fr_118px_90px_128px_118px_20px] px-5 py-2 gap-2.5 border-b border-white/5 bg-white/[0.015] max-md:!hidden">
            {[
              { label: "Issue",    center: false },
              { label: "Type",     center: true  },
              { label: "Priority", center: true  },
              { label: "Status",   center: true  },
              { label: "Due",      center: true  },
              { label: "",         center: false },
            ].map(({ label, center }, i) => (
              <span key={i} className={`text-[10.5px] text-zinc-500 uppercase tracking-widest font-sans font-semibold ${center ? "text-center" : "text-left"}`}>
                {label}
              </span>
            ))}
          </div>
          <div className="py-1">
            {sorted.map((issue, i) => (
              <IssueRow key={issue._id} issue={issue} router={router} isLast={i === sorted.length - 1} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── FILTER SELECT ────────────────────────────────────────
function FilterSelect({ value, onChange, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options = React.Children.toArray(children)
    .filter(child => child.type === 'option')
    .map(child => ({
      value: child.props.value,
      label: child.props.children
    }));

  const selected = options.find(o => o.value === value) || options[0];

  return (
    <div className="relative group" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center justify-between appearance-none bg-white/[0.04] border hover:bg-white/[0.06] rounded-lg py-1.5 pl-3 pr-2.5 text-[12.5px] font-sans cursor-pointer min-w-[116px] transition-all outline-none ${open ? 'border-indigo-500/50 ring-1 ring-indigo-500/30' : 'border-white/[0.09] hover:border-white/[0.15]'} ${value !== "all" ? "text-zinc-200 font-medium" : "text-zinc-400 font-normal"}`}
      >
        <span>{selected?.label}</span>
        <ChevronDown size={12} className={`text-zinc-500 ml-2 pointer-events-none group-hover:text-zinc-400 transition-transform duration-200 ${open ? '-rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1.5 w-full min-w-[140px] bg-zinc-950/95 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.6)] z-50 animate-in fade-in zoom-in-95 duration-100 p-1">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className={`w-full flex items-center shrink-0 text-left px-2.5 py-1.5 text-[12.5px] font-sans cursor-pointer transition-colors rounded-lg mb-[1px] last:mb-0 ${value === opt.value ? 'bg-indigo-500/10 text-indigo-400 font-medium' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────
export default function IssuesPage() {
  const router = useRouter();
  const [allIssues,      setAllIssues]      = useState([]);
  const [grouped,        setGrouped]        = useState({});
  const [loading,        setLoading]        = useState(true);
  const [statusFilter,   setStatusFilter]   = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [typeFilter,     setTypeFilter]     = useState("all");
  const [dueDateFilter,  setDueDateFilter]  = useState("all");
  const [search,         setSearch]         = useState("");



  useEffect(() => {
    (async () => {
      try {
        const { data: projectList } = await api.get("/projects");
        const results = await Promise.allSettled(
          projectList.map(p => api.get(`/issues/project/${p._id}`))
        );
        const issues = results
          .filter(r => r.status === "fulfilled")
          .flatMap((r, i) => r.value.data.map(issue => ({
            ...issue,
            projectName: projectList[i]?.name ?? "Unknown",
            projectId:   projectList[i]?._id,
          })));
        setAllIssues(issues);
      } catch { toast.error("Failed to load issues"); }
      finally { setLoading(false); }
    })();
  }, []);

  useEffect(() => {
    let result = [...allIssues];
    if (statusFilter   !== "all") result = result.filter(i => i.status === statusFilter);
    if (priorityFilter !== "all") result = result.filter(i => i.priority === priorityFilter);
    if (typeFilter     !== "all") result = result.filter(i => (i.type || "Bug") === typeFilter);
    if (dueDateFilter === "overdue")  result = result.filter(i => getDueStatus(i.dueDate) === "overdue");
    if (dueDateFilter === "week")     result = result.filter(i => getDueStatus(i.dueDate) === "soon");
    if (dueDateFilter === "nodate")   result = result.filter(i => !i.dueDate);
    if (dueDateFilter === "has_date") result = result.filter(i => !!i.dueDate);
    if (search.trim()) result = result.filter(i =>
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.description?.toLowerCase().includes(search.toLowerCase())
    );
    const groups = {};
    result.forEach(i => { if (!groups[i.projectName]) groups[i.projectName] = []; groups[i.projectName].push(i); });
    setGrouped(groups);
  }, [statusFilter, priorityFilter, typeFilter, dueDateFilter, search, allIssues]);

  const totalFiltered = Object.values(grouped).reduce((s, a) => s + a.length, 0);

  const activeFilters = [
    statusFilter   !== "all" && { label: statusFilter,   clear: () => setStatusFilter("all")   },
    priorityFilter !== "all" && { label: priorityFilter, clear: () => setPriorityFilter("all") },
    typeFilter     !== "all" && { label: typeFilter,     clear: () => setTypeFilter("all")     },
    dueDateFilter  !== "all" && { label: { overdue: "Overdue", week: "Due this week", nodate: "No date", has_date: "Has date" }[dueDateFilter], clear: () => setDueDateFilter("all") },
  ].filter(Boolean);

  return (
    <ProtectedRoute>
      <div className="fixed inset-0 flex overflow-hidden pt-[60px] bg-black text-zinc-200 font-sans selection:bg-indigo-500/30">
        <Sidebar />

        <main className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">

          {/* ── Sticky header ── */}
          <div className="shrink-0 px-7 pt-5 pb-4 border-b border-white/5 bg-black/60 backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-300 relative z-10">
            <div className="mb-4 flex items-baseline gap-3">
              <h1 className="text-lg font-semibold text-zinc-100 tracking-tight m-0">Issues</h1>
              {!loading && (
                <p className="text-[12.5px] text-zinc-400 m-0">
                  {totalFiltered} issue{totalFiltered !== 1 ? "s" : ""} across{" "}
                  <span className="text-zinc-300">{Object.keys(grouped).length} project{Object.keys(grouped).length !== 1 ? "s" : ""}</span>
                </p>
              )}
              {loading && (
                <span className="text-[12.5px] text-zinc-500">loading…</span>
              )}
            </div>

            {/* Filters row */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Search */}
              <div className="flex items-center gap-2 bg-white/[0.04] border border-white/[0.09] focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/30 rounded-lg py-1.5 px-3 w-[210px] transition-all">
                <Search size={14} className="text-zinc-500 shrink-0" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search issues…"
                  className="bg-transparent border-none text-zinc-200 text-[12.5px] font-sans w-full outline-none placeholder:text-zinc-600"
                />
                {search && (
                  <button onClick={() => setSearch("")} className="bg-transparent border-none cursor-pointer text-zinc-500 hover:text-zinc-300 flex p-0 shrink-0">
                    <X size={12} />
                  </button>
                )}
              </div>

              <div style={{ width: 1, height: 18, background: "rgba(255,255,255,0.08)", flexShrink: 0, margin: "0 2px" }} />

              <FilterSelect value={statusFilter}   onChange={setStatusFilter}>
                <option value="all">Status</option>
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </FilterSelect>

              <FilterSelect value={priorityFilter} onChange={setPriorityFilter}>
                <option value="all">Priority</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </FilterSelect>

              <FilterSelect value={typeFilter}     onChange={setTypeFilter}>
                <option value="all">Type</option>
                <option value="Bug">Bug</option>
                <option value="Feature">Feature</option>
                <option value="Improvement">Improvement</option>
                <option value="Task">Task</option>
              </FilterSelect>

              <FilterSelect value={dueDateFilter}  onChange={setDueDateFilter}>
                <option value="all">Due date</option>
                <option value="overdue">Overdue</option>
                <option value="week">This week</option>
                <option value="has_date">Has date</option>
                <option value="nodate">No date</option>
              </FilterSelect>

              {activeFilters.map(({ label, clear }) => (
                <button key={label} onClick={clear}
                  className="flex items-center gap-1.5 text-[11.5px] text-zinc-300 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-full cursor-pointer font-sans font-medium transition-colors hover:bg-indigo-500/20">
                  {label} <X size={10} />
                </button>
              ))}
            </div>
          </div>

          {/* ── Scrollable content ── */}
          <div className="flex-1 overflow-y-auto px-6 py-5 custom-scrollbar pb-10">
            {loading ? (
              <div className="flex flex-col gap-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="animate-pulse bg-white/5 h-[88px] rounded-[18px]" style={{ opacity: 0.25 + i * 0.1 }} />
                ))}
              </div>
            ) : totalFiltered === 0 ? (
              <div className="text-center py-[72px] border border-dashed border-white/[0.08] rounded-[20px] bg-white/[0.015]">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center mx-auto mb-3.5 shadow-sm">
                  <Bug size={24} className="text-zinc-600" />
                </div>
                <span className="font-sans text-[13.5px] text-zinc-400 font-normal">
                  {search || statusFilter !== "all" || priorityFilter !== "all" || typeFilter !== "all" || dueDateFilter !== "all"
                    ? "No issues match your filters."
                    : "No issues found."}
                </span>
                {(search || activeFilters.length > 0) && (
                  <p className="text-[12px] text-zinc-500 mt-2 font-sans">
                    Try adjusting or clearing your filters.
                  </p>
                )}
              </div>
            ) : (
              <>
                {dueDateFilter === "all" && (
                  <AttentionBanner issues={allIssues} router={router} />
                )}
                {Object.entries(grouped).map(([projectName, issues], idx) => (
                  <ProjectSection
                    key={projectName}
                    projectName={projectName}
                    issues={issues}
                    router={router}
                    accent={PROJECT_ACCENTS[idx % PROJECT_ACCENTS.length]}
                  />
                ))}
              </>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}