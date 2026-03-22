"use client";
import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { Plus, FolderKanban, Trash2, Search, X, ArrowUpRight, Layers } from "lucide-react";
import { useRouter } from "next/navigation";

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

  /* ─── Sidebar override ─── */
  aside, nav, [class*="sidebar"], [class*="Sidebar"] {
    background: var(--bg) !important;
    border-right: 1px solid var(--b) !important;
  }

  .pr {
    background: var(--bg) !important;
    color: var(--t1);
    font-family: var(--fn);
    -webkit-font-smoothing: antialiased;
  }

  /* ─── Cards ─── */
  .pc {
    background: var(--card);
    border: 1px solid var(--b);
    border-radius: 12px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: border-color .2s ease, transform .15s, box-shadow .18s;
  }
  .pc:hover {
    border-color: rgba(129,140,248,0.3);
    transform: translateY(-1px);
    box-shadow: 0 4px 20px rgba(0,0,0,0.4);
  }

  .pc-inner { position: relative; z-index: 1; }

  /* ─── Dot accent ─── */
  .pc-dot {
    width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0;
  }

  /* ─── Delete button ─── */
  .pc-del {
    opacity: 0; background: transparent; border: none; cursor: pointer;
    padding: 4px; border-radius: 5px; color: var(--t3);
    transition: opacity .15s, color .15s;
    flex-shrink: 0; display: flex; align-items: center;
  }
  .pc:hover .pc-del { opacity: 1; }
  .pc-del:hover { color: var(--red) !important; }

  .pc-arrow {
    opacity: 0; transition: opacity .18s, transform .18s;
    transform: translate(-2px, 2px); display: flex;
  }
  .pc:hover .pc-arrow { opacity: 1; transform: translate(0,0); }

  /* ─── Inputs ─── */
  .di {
    width: 100%;
    background: rgba(255,255,255,0.05);
    border: 1px solid var(--b);
    border-radius: 10px;
    padding: 12px 16px;
    color: var(--t1);
    font-size: 14px;
    font-family: var(--fn);
    transition: border-color .15s;
  }
  .di:focus { outline: none; border-color: var(--bhi); }
  .di::placeholder { color: var(--t3); }
  textarea.di { resize: vertical; min-height: 84px; line-height: 1.65; }

  /* ─── Scrollbar ─── */
  ::-webkit-scrollbar { width: 2px; }
  ::-webkit-scrollbar-thumb { background: #1a1a1a; border-radius: 2px; }

  /* ─── Skeleton ─── */
  @keyframes pl { 0%,100%{opacity:.04} 50%{opacity:.09} }
  .sk { background: rgba(255,255,255,0.05); border-radius: 10px; animation: pl 2.2s infinite; }

  /* ─── Stagger reveal ─── */
  @keyframes fu {
    from { opacity:0; transform:translateY(8px); }
    to   { opacity:1; transform:translateY(0); }
  }
  .f0{animation:fu .35s ease both}  .f1{animation:fu .35s .06s ease both}
  .f2{animation:fu .35s .12s ease both} .f3{animation:fu .35s .18s ease both}
  .f4{animation:fu .35s .24s ease both} .f5{animation:fu .35s .30s ease both}

  /* ─── Modal overlay ─── */
  .mo-ov {
    position: fixed; inset: 0;
    background: rgba(0,0,0,0.88);
    backdrop-filter: blur(14px);
    display: flex; align-items: center; justify-content: center;
    z-index: 100; padding: 20px;
    animation: fu .16s ease both;
  }

  /* ─── Search ─── */
  .search-wrap {
    display: flex; align-items: center; gap: 8px;
    background: rgba(255,255,255,0.05);
    border: 1px solid var(--b);
    border-radius: 10px; padding: 8px 14px;
    width: 240px; transition: border-color .15s;
  }
  .search-wrap:focus-within { border-color: var(--bhi); }

  /* ─── Stat pill ─── */
  .stat-pill {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 4px 10px;
    background: rgba(255,255,255,0.05);
    border: 1px solid var(--b);
    border-radius: 6px;
    font-family: var(--mo); font-size: 11px; color: var(--t3);
  }
  .stat-pill span { color: var(--t2); }

  /* ─── New Project btn ─── */
  .new-btn {
    display: flex; align-items: center; gap: 6px;
    background: #ffffff;
    border: none; border-radius: 10px; padding: 10px 18px;
    color: #000; font-size: 13px;
    font-family: var(--fn); font-weight: 600;
    cursor: pointer; letter-spacing: -0.01em;
    transition: opacity .15s, transform .12s;
  }
  .new-btn:hover { opacity: 0.88; transform: translateY(-1px); }

  /* ─── Cancel btn ─── */
  .cancel-btn {
    flex: 1; padding: 12px; border-radius: 10px;
    background: transparent;
    border: 1px solid var(--b);
    color: var(--t2); font-size: 13px;
    font-family: var(--fn); cursor: pointer;
    transition: border-color .15s, color .15s;
  }
  .cancel-btn:hover { border-color: var(--bhi); color: var(--t1); }

  /* ─── Submit btn ─── */
  .submit-btn {
    flex: 2; padding: 12px; border-radius: 10px;
    border: none; background: #ffffff;
    color: #000; font-size: 13px;
    font-family: var(--fn); font-weight: 600;
    cursor: pointer; transition: opacity .15s;
  }
  .submit-btn:disabled { background: var(--card); color: var(--t3); cursor: default; opacity: 1; }
  .submit-btn:not(:disabled):hover { opacity: 0.86; }

  /* ─── Divider ─── */
  .card-divider { border: none; border-top: 1px solid var(--b); margin: 0; }

  /* ─── Label ─── */
  .field-label {
    display: block;
    font-family: var(--mo); font-size: 10px; color: var(--t3);
    text-transform: uppercase; letter-spacing: 0.09em;
    margin-bottom: 8px; font-weight: 500;
  }

  /* ─── Close btn ─── */
  .close-btn {
    background: transparent;
    border: 1px solid var(--b);
    cursor: pointer; color: var(--t3);
    padding: 6px; border-radius: 8px;
    display: flex; transition: border-color .15s, color .15s;
  }
  .close-btn:hover { color: var(--t1); border-color: var(--bhi); }

  /* ─── Divider line in header ─── */
  .v-divider {
    width: 1px; height: 16px;
    background: var(--b); flex-shrink: 0;
  }
`;

/* Minimal monochrome dots — position cycles through 8 shades */
const DOT_COLORS = [
  "#ffffff","#c8c8c8","#a0a0a0","#787878",
  "#505050","#383838","#282828","#181818",
];

export default function ProjectsPage() {
  const router = useRouter();
  const [projects,  setProjects]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form,      setForm]      = useState({ name:"", description:"" });
  const [creating,  setCreating]  = useState(false);
  const [search,    setSearch]    = useState("");
  const [issueCnt,  setIssueCnt]  = useState({});

  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = GLOBAL_CSS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  useEffect(() => {
    const h = e => { if (e.key === "Escape") setShowModal(false); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const fetchProjects = async () => {
    try {
      const { data } = await api.get("/projects");
      setProjects(data);
      const counts = {};
      await Promise.allSettled(data.map(async p => {
        try { const { data: iss } = await api.get(`/issues/project/${p._id}`); counts[p._id] = iss.length; }
        catch { counts[p._id] = 0; }
      }));
      setIssueCnt(counts);
    } catch { toast.error("Failed to load projects"); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async e => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setCreating(true);
    try {
      await api.post("/projects", form);
      toast.success("Project created");
      setShowModal(false);
      setForm({ name:"", description:"" });
      fetchProjects();
    } catch (err) { toast.error(err.response?.data?.message || "Failed to create"); }
    finally { setCreating(false); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm("Delete this project and all its issues?")) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success("Deleted");
      setProjects(p => p.filter(x => x._id !== id));
    } catch { toast.error("Failed to delete"); }
  };

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.description || "").toLowerCase().includes(search.toLowerCase())
  );
  const totalIssues = Object.values(issueCnt).reduce((a,b) => a+b, 0);

  return (
    <ProtectedRoute>
      <div className="pr" style={{ position:"fixed", inset:0, display:"flex", overflow:"hidden", paddingTop:60 }}>
        <Sidebar />

        <main style={{ flex:1, minWidth:0, display:"flex", flexDirection:"column", height:"100%", overflow:"hidden" }}>

          {/* ── Header ── */}
          <div className="f0 max-md:!flex-col max-md:!items-stretch max-md:!gap-3 max-md:!px-5 max-md:!py-4" style={{
            flexShrink:0,
            padding:"18px 32px",
            borderBottom:"1px solid var(--b)",
            background:"var(--bg)",
            backdropFilter:"blur(14px)",
            WebkitBackdropFilter:"blur(14px)",
            display:"flex", alignItems:"center", justifyContent:"space-between", gap:16,
          }}>
            
            {/* Top Row for Mobile (Title + NewBtn), Full block for Desktop */}
            <div style={{ display:"flex", alignItems:"center", gap:16 }} className="max-md:!w-full max-md:!justify-between max-md:!gap-0">
              
              {/* Title block */}
              <div style={{ display:"flex", alignItems:"center", gap:10 }} className="max-md:!flex-col max-md:!items-start max-md:!gap-0.5">
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <Layers size={16} color="var(--t2)" strokeWidth={1.8} />
                  <span style={{ fontSize:15, fontWeight:500, color:"var(--t1)", letterSpacing:"-0.025em" }} className="max-md:!text-[16px]">
                    Projects
                  </span>
                </div>
                {/* Mobile-only stats */}
                {!loading && (
                  <div className="hidden max-md:!flex font-mono text-[11px] text-[var(--t3)]">
                    <span style={{color:"var(--t2)", marginRight:4}}>{projects.length}</span> workspaces 
                    <span style={{margin:"0 6px"}}>·</span>
                    <span style={{color:"var(--t2)", marginRight:4}}>{totalIssues}</span> issues
                  </div>
                )}
              </div>

              <div className="v-divider max-md:!hidden" />

              {/* Desktop-only Stats */}
              {!loading && (
                <div style={{ display:"flex", gap:6 }} className="max-md:!hidden">
                  <div className="stat-pill"><span>{projects.length}</span> workspaces</div>
                  <div className="stat-pill"><span>{totalIssues}</span> issues</div>
                </div>
              )}

              <div className="v-divider max-md:!hidden" />

              {/* Search Desktop (hidden on mobile, moved below) */}
              <div className="search-wrap max-md:!hidden">
                <Search size={14} color="var(--t3)" strokeWidth={2} style={{ flexShrink:0 }} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search…"
                  style={{
                    background:"transparent", border:"none", outline:"none",
                    color:"var(--t1)", fontSize:13, fontFamily:"var(--fn)", width:"100%",
                  }}
                />
                {search && (
                  <button onClick={() => setSearch("")} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--t3)", padding:0, display:"flex" }}>
                    <X size={11} />
                  </button>
                )}
              </div>
              
              {/* Mobile New Project Button (Rendered here inside the flex-between on mobile) */}
              <button className="new-btn max-md:!flex max-md:!px-3 max-md:!py-1.5 max-md:!text-[12px]" style={{ display: "none" }} onClick={() => setShowModal(true)}>
                <Plus size={14} strokeWidth={2.5} />
                New
              </button>
            </div>

            {/* Desktop New Project Button (hidden on mobile) */}
            <button className="new-btn max-md:!hidden" onClick={() => setShowModal(true)}>
              <Plus size={14} strokeWidth={2.5} />
              New Project
            </button>
            
            {/* Mobile Search Bar (full width) */}
            <div className="search-wrap max-md:!flex max-md:!w-full max-md:!mt-0" style={{ display: "none" }}>
               <Search size={14} color="var(--t3)" strokeWidth={2} style={{ flexShrink:0 }} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search…"
                  style={{
                    background:"transparent", border:"none", outline:"none",
                    color:"var(--t1)", fontSize:13, fontFamily:"var(--fn)", width:"100%",
                  }}
                />
                {search && (
                  <button onClick={() => setSearch("")} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--t3)", padding:0, display:"flex" }}>
                    <X size={11} />
                  </button>
                )}
            </div>
          </div>

          {/* ── Grid ── */}
          <div style={{ flex:1, overflowY:"auto", padding:"28px 32px 48px" }}>

            {loading ? (
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))", gap:12 }}>
                {[1,2,3,4,5,6].map(i => <div key={i} className="sk" style={{ height:168 }} />)}
              </div>

            ) : filtered.length === 0 ? (
              <div style={{ 
                display:"flex", 
                flexDirection:"column", 
                alignItems:"center", 
                justifyContent:"center", 
                height:"100%", 
                gap:24,
                padding: "0 20px",
                minHeight: "400px"
              }}>
                {/* Icon Container */}
                <div style={{ 
                  position: "relative",
                  width:80, 
                  height:80, 
                  borderRadius:20, 
                  background:"linear-gradient(135deg, var(--card) 0%, rgba(129,140,248,0.05) 100%)", 
                  border:"1px solid var(--b)", 
                  display:"flex", 
                  alignItems:"center", 
                  justifyContent:"center",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.15)"
                }}>
                  <div style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 20,
                    background: "linear-gradient(135deg, rgba(129,140,248,0.1) 0%, transparent 100%)",
                    opacity: 0.5
                  }} />
                  <FolderKanban size={32} color="var(--t2)" strokeWidth={1.5} style={{ position: "relative", zIndex: 1 }} />
                </div>

                {/* Text Content */}
                <div style={{ textAlign:"center", maxWidth: 320 }}>
                  <h2 style={{ 
                    fontSize:18, 
                    fontWeight:600, 
                    color:"var(--t1)", 
                    marginBottom:8, 
                    letterSpacing:"-0.02em",
                    lineHeight: 1.3
                  }}>
                    {search ? "No projects found" : "Start your first project"}
                  </h2>
                  <p style={{ 
                    fontSize:14, 
                    color:"var(--t3)",
                    lineHeight: 1.5,
                    marginBottom: 20
                  }}>
                    {search 
                      ? "Try adjusting your search terms or filters to find what you're looking for."
                      : "Create a workspace to organize your issues, collaborate with your team, and ship faster."
                    }
                  </p>
                  {!search && (
                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <button 
                        onClick={() => setShowModal(true)} 
                        className="new-btn" 
                        style={{ 
                          padding: "12px 24px",
                          fontSize: 14,
                          gap: 8
                        }}
                      >
                        <Plus size={16} strokeWidth={2.5} />
                        Create Project
                      </button>
                    </div>
                  )}
                </div>
              </div>

            ) : (
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))", gap:12 }}>
                {filtered.map((proj, idx) => {
                  const dotColor = DOT_COLORS[idx % DOT_COLORS.length];
                  const count    = issueCnt[proj._id] ?? 0;
                  return (
                    <div key={proj._id} className={`pc f${Math.min(idx,5)}`} onClick={() => router.push(`/projects/${proj._id}`)}>
                      <div className="pc-inner" style={{ padding:"20px 20px 16px 22px" }}>

                        {/* Row 1: name + actions */}
                        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:8, marginBottom:10 }}>
                          <div style={{ display:"flex", alignItems:"center", gap:8, minWidth:0 }}>
                            <div className="pc-dot" style={{ background:dotColor, marginTop:1, opacity:0.7 }} />
                            <p style={{
                              fontSize:14, fontWeight:500, color:"var(--t1)",
                              letterSpacing:"-0.02em", whiteSpace:"nowrap",
                              overflow:"hidden", textOverflow:"ellipsis",
                            }}>
                              {proj.name}
                            </p>
                          </div>

                          <div style={{ display:"flex", alignItems:"center", gap:2, flexShrink:0 }}>
                            <div className="pc-arrow">
                              <ArrowUpRight size={12} color="var(--t3)" strokeWidth={2} />
                            </div>
                            <button className="pc-del" onClick={e => handleDelete(proj._id, e)}>
                              <Trash2 size={11} strokeWidth={1.8} />
                            </button>
                          </div>
                        </div>

                        {/* Row 2: description */}
                        <p style={{
                          fontSize:12, color:"var(--t3)", lineHeight:1.6,
                          display:"-webkit-box", WebkitLineClamp:2,
                          WebkitBoxOrient:"vertical", overflow:"hidden",
                          marginBottom:16, minHeight:36, paddingLeft:13,
                        }}>
                          {proj.description || "No description"}
                        </p>

                        {/* Row 3: stats + date */}
                        <hr className="card-divider" />
                        <div style={{
                          display:"flex", alignItems:"center",
                          justifyContent:"space-between",
                          paddingTop:12,
                        }}>
                          <div style={{ display:"flex", gap:12 }}>
                            <span style={{ fontSize:11, fontFamily:"var(--mo)", color:"var(--t3)" }}>
                              <span style={{ color:"var(--t2)" }}>{count}</span> issues
                            </span>
                            <span style={{ fontSize:11, fontFamily:"var(--mo)", color:"var(--t3)" }}>
                              <span style={{ color:"var(--t2)" }}>{proj.members?.length || 0}</span> members
                            </span>
                          </div>
                          <span style={{ fontSize:10.5, fontFamily:"var(--mo)", color:"var(--t3)" }}>
                            {new Date(proj.createdAt).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}
                          </span>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ── Create Project Modal ── */}
      {showModal && (
        <div className="mo-ov" onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div style={{
            background:"#0c0c0c",
            border:"1px solid var(--border2)",
            borderRadius:14, padding:"26px 26px 22px",
            width:"100%", maxWidth:420,
            boxShadow:"0 40px 80px rgba(0,0,0,0.9)",
          }}>

            {/* Header */}
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:22 }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <FolderKanban size={14} color="var(--t2)" strokeWidth={1.8} />
                <span style={{ fontSize:14, fontWeight:500, color:"var(--t1)", letterSpacing:"-0.025em" }}>
                  New Project
                </span>
              </div>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <X size={12} />
              </button>
            </div>

            <form onSubmit={handleCreate} style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <div>
                <label className="field-label">Project name</label>
                <input
                  required
                  value={form.name}
                  onChange={e => setForm({...form, name:e.target.value})}
                  placeholder="e.g. DeltaX Backend"
                  className="di"
                  autoFocus
                />
              </div>
              <div>
                <label className="field-label">
                  Description{" "}
                  <span style={{ textTransform:"none", letterSpacing:0, opacity:.5 }}>(optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={e => setForm({...form, description:e.target.value})}
                  placeholder="What is this project about?"
                  className="di"
                />
              </div>

              <div style={{ display:"flex", gap:8, marginTop:4 }}>
                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="submit-btn"
                  disabled={creating || !form.name.trim()}
                >
                  {creating ? "Creating…" : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
}