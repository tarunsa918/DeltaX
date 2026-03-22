"use client";
import { useEffect, useState } from "react";
import { use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { Github, Link2, Unlink, RefreshCw, CheckCircle, Settings, ArrowLeft, ExternalLink, AlertCircle } from "lucide-react";

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:      #000000;
    --surface: #0c0c0c;
    --raised:  #111111;
    --border:  rgba(255,255,255,0.10);
    --border2: rgba(255,255,255,0.18);
    --t1:      #f0f0f0;
    --t2:      #b0b0b0;
    --t3:      #6b6b6b;
    --t4:      #353535;
    --fn:      'Geist', sans-serif;
    --mo:      'Geist Mono', monospace;
  }

  aside, nav, [class*="sidebar"], [class*="Sidebar"] {
    background: #000000 !important;
    border-right: 1px solid rgba(255,255,255,0.05) !important;
  }

  .st { background: var(--bg) !important; color: var(--t1); font-family: var(--fn); -webkit-font-smoothing: antialiased; }

  ::-webkit-scrollbar { width: 2px; }
  ::-webkit-scrollbar-thumb { background: #1a1a1a; border-radius: 2px; }

  /* animations */
  @keyframes fu { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
  .f0{animation:fu .3s ease both} .f1{animation:fu .3s .08s ease both} .f2{animation:fu .3s .16s ease both}

  /* skeleton */
  @keyframes pl { 0%,100%{opacity:.04} 50%{opacity:.09} }
  .sk { background: rgba(255,255,255,0.05); border-radius: 8px; animation: pl 2.2s infinite; }

  /* back button */
  .back-btn {
    display: flex; align-items: center; gap: 6px;
    background: transparent; border: 1px solid var(--border);
    border-radius: 7px; padding: 6px 11px; color: var(--t3);
    font-size: 12px; font-family: var(--fn); cursor: pointer; transition: all .15s;
  }
  .back-btn:hover { color: var(--t1); border-color: var(--border2); }

  /* repo item */
  .repo-item {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 13px; border-radius: 8px;
    border: 1px solid var(--border);
    background: transparent; cursor: pointer;
    transition: border-color .15s, background .15s;
    font-family: var(--fn); width: 100%; text-align: left;
  }
  .repo-item:hover:not(:disabled):not(.repo-selected) { border-color: var(--border2); background: var(--raised); }
  .repo-item.repo-selected { border-color: var(--border2); background: var(--raised); }
  .repo-item:disabled { opacity: 0.5; cursor: not-allowed; }

  /* info row */
  .info-row {
    display: flex; align-items: flex-start; gap: 10px;
    padding: 10px 12px; border-radius: 7px;
    background: var(--raised); border: 1px solid var(--border);
    font-size: 11.5px; color: var(--t3); font-family: var(--mo);
    line-height: 1.6;
  }

  /* inline code tag */
  .code-tag {
    display: inline-block; padding: 1px 7px; border-radius: 5px;
    background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
    font-family: var(--mo); font-size: 11px; color: #e0e0e0;
    font-weight: 500; letter-spacing: 0.01em;
  }

  /* action button */
  .action-btn {
    display: flex; align-items: center; gap: 7px;
    padding: 8px 14px; border-radius: 8px;
    border: 1px solid var(--border); background: transparent;
    color: var(--t2); font-size: 12px; font-family: var(--fn);
    cursor: pointer; transition: all .15s;
  }
  .action-btn:hover { border-color: var(--border2); color: var(--t1); }
  .action-btn.danger { color: var(--t3); border-color: var(--border); }
  .action-btn.danger:hover { color: #fc8181; border-color: rgba(252,129,129,0.3); background: rgba(252,129,129,0.04); }
  .action-btn:disabled { opacity: 0.45; cursor: not-allowed; }

  /* spinner */
  @keyframes spin { to { transform: rotate(360deg); } }
  .spinner { animation: spin .7s linear infinite; }

  /* section card */
  .section-card {
    background: transparent;
    border: 1px solid var(--border);
    border-radius: 12px; overflow: hidden;
  }
  .section-hdr {
    padding: 16px 20px 14px;
    border-bottom: 1px solid var(--border);
    display: flex; align-items: center; gap: 12px;
  }
  .section-body { padding: 20px; }
`;

export default function ProjectSettingsPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [project,      setProject]      = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [repos,        setRepos]        = useState([]);
  const [accessToken,  setAccessToken]  = useState(null);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [connecting,   setConnecting]   = useState(false);
  const [disconnecting,setDisconnecting]= useState(false);
  const [deletingProject, setDeletingProject] = useState(false);

  useEffect(() => {
    const el = document.createElement("style"); el.textContent = CSS; document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  useEffect(() => {
    const reposParam = searchParams.get("repos");
    const tokenParam = searchParams.get("token");
    if (reposParam && tokenParam) {
      try {
        const parsedRepos = JSON.parse(decodeURIComponent(reposParam));
        setRepos(parsedRepos);
        setAccessToken(tokenParam);
        router.replace(`/projects/${id}/settings`, { scroll: false });
      } catch (e) {
        toast.error("Failed to load repositories from GitHub");
      }
    }
  }, [searchParams]);

  useEffect(() => { if (id) fetchProject(); }, [id]);

  const fetchProject = async () => {
    try { const { data } = await api.get(`/projects/${id}`); setProject(data); }
    catch { toast.error("Failed to load project"); }
    finally { setLoading(false); }
  };

  const handleConnectGithub = () => {
    const token = localStorage.getItem("token");
    window.location.assign(`${process.env.NEXT_PUBLIC_API_URL}/github/connect/${id}?token=${token}`);
  };

  const handleSelectRepo = async (repo) => {
    if (!accessToken) { toast.error("Access token missing. Please reconnect GitHub."); return; }
    setSelectedRepo(repo);
    setConnecting(true);
    try {
      const { data } = await api.post(`/github/repo/${id}`, {
        repoFullName: repo.full_name ?? repo.name,
        accessToken,
        repoUrl: repo.html_url ?? repo.url ?? "",
      });
      setProject(prev => ({ ...prev, github: data.github }));
      setRepos([]); setAccessToken(null); setSelectedRepo(null);
      toast.success(`Connected to ${repo.full_name ?? repo.name}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to connect repo");
      setSelectedRepo(null);
    } finally { setConnecting(false); }
  };

  const handleDisconnect = async () => {
    setDisconnecting(true);
    try {
      await api.delete(`/github/repo/${id}`);
      setProject(prev => ({ ...prev, github: null }));
      toast.success("GitHub disconnected");
    } catch (err) { toast.error(err.response?.data?.message || "Failed to disconnect"); }
    finally { setDisconnecting(false); }
  };

  const handleChangeRepo = async () => {
    handleDisconnect();
    handleConnectGithub();
  };
  const handleDeleteProject = async () => {
     if (!confirm(`Delete "${project?.name}" and all its issues?`)) return;
     setDeletingProject(true);
     try {
       await api.delete(`/projects/${id}`);
       toast.success("Project and related data deleted successfully");
       router.push("/dashboard");
     } catch (err) {
       toast.error(err.response?.data?.message || "Failed to delete project");
     } finally {
       setDeletingProject(false);
     }
  };

  const isConnected   = !!project?.github?.repoFullName;
  const showRepoPicker = repos.length > 0 && accessToken;

  return (
    <ProtectedRoute>
      <div className="st" style={{ position:"fixed", inset:0, display:"flex", overflow:"hidden", paddingTop:60 }}>
        <Sidebar />

        <main style={{ flex:1, overflowY:"auto", background:"#000" }} className="max-md:!pb-[60px]">
          <div style={{ maxWidth:640, margin:"0 auto", padding:"28px 28px 60px" }}>

            {/* ── Header ── */}
            <div className="f0" style={{ display:"flex", alignItems:"center", gap:12, marginBottom:28 }}>
              <button className="back-btn" onClick={() => router.push(`/projects/${id}`)}>
                <ArrowLeft size={12} strokeWidth={2} /> Back
              </button>
              <div style={{ width:1, height:16, background:"var(--border)", flexShrink:0 }} />
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <Settings size={13} color="var(--t3)" strokeWidth={1.8} />
                <span style={{ fontSize:13.5, fontWeight:500, color:"var(--t1)", letterSpacing:"-0.025em" }}>
                  Project Settings
                </span>
                {project && (
                  <span style={{ fontSize:12, color:"var(--t3)", fontFamily:"var(--mo)" }}>
                    / {project.name}
                  </span>
                )}
              </div>
            </div>

            {loading ? (
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {[56, 280, 120].map((h, i) => <div key={i} className="sk" style={{ height:h }} />)}
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

                {/* ── GitHub Integration Card ── */}
                <div className="section-card f1">
                  <div className="section-hdr">
                    <div style={{ width:32, height:32, borderRadius:8, background:"var(--raised)", border:"1px solid var(--border)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      <Github size={15} color="var(--t2)" strokeWidth={1.8} />
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontSize:13, fontWeight:500, color:"var(--t1)", marginBottom:2, letterSpacing:"-0.02em" }}>
                        GitHub Integration
                      </p>
                      <p style={{ fontSize:11, color:"var(--t3)" }}>
                        Link a repository to auto-track commits on issues
                      </p>
                    </div>
                    {isConnected && !showRepoPicker && (
                      <span style={{ display:"flex", alignItems:"center", gap:5, fontSize:10, fontFamily:"var(--mo)", color:"var(--t2)", border:"1px solid var(--border)", padding:"3px 9px", borderRadius:5, flexShrink:0 }}>
                        <span style={{ width:5, height:5, borderRadius:"50%", background:"#4ade80" }} />
                        connected
                      </span>
                    )}
                  </div>

                  <div className="section-body" style={{ display:"flex", flexDirection:"column", gap:14 }}>

                    {/* ── Repo picker (after OAuth) ── */}
                    {showRepoPicker && (
                      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                        <p style={{ fontSize:12, fontWeight:500, color:"var(--t2)", marginBottom:2 }}>
                          Select a repository to connect:
                        </p>
                        <div style={{ display:"flex", flexDirection:"column", gap:6, maxHeight:280, overflowY:"auto" }}>
                          {repos.map(repo => {
                            const repoName  = repo.full_name ?? repo.name;
                            const isSelected = selectedRepo?.name === repo.name;
                            return (
                              <button key={repoName}
                                onClick={() => !connecting && handleSelectRepo(repo)}
                                disabled={connecting}
                                className={`repo-item${isSelected?" repo-selected":""}`}
                                style={{ opacity: connecting && !isSelected ? 0.4 : 1 }}>
                                <Github size={13} color="var(--t3)" strokeWidth={1.8} style={{ flexShrink:0 }} />
                                <div style={{ flex:1, minWidth:0 }}>
                                  <p style={{ fontSize:12.5, fontWeight:500, color:"var(--t1)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                                    {repoName}
                                  </p>
                                  {repo.private && (
                                    <span style={{ fontSize:10, color:"var(--t4)", fontFamily:"var(--mo)" }}>Private</span>
                                  )}
                                </div>
                                {connecting && isSelected && (
                                  <div className="spinner" style={{ width:14, height:14, border:"1.5px solid var(--border2)", borderTopColor:"var(--t2)", borderRadius:"50%", flexShrink:0 }} />
                                )}
                              </button>
                            );
                          })}
                        </div>
                        <button onClick={() => { setRepos([]); setAccessToken(null); }}
                          style={{ background:"none", border:"none", cursor:"pointer", color:"var(--t3)", fontSize:11.5, fontFamily:"var(--fn)", textAlign:"left", padding:0, transition:"color .12s" }}
                          onMouseEnter={e => e.currentTarget.style.color="var(--t2)"}
                          onMouseLeave={e => e.currentTarget.style.color="var(--t3)"}>
                          Cancel
                        </button>
                      </div>
                    )}

                    {/* ── Already connected ── */}
                    {isConnected && !showRepoPicker && (
                      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                        {/* Repo display */}
                        <div style={{ display:"flex", alignItems:"center", gap:10, background:"var(--raised)", border:"1px solid var(--border)", borderRadius:8, padding:"11px 14px" }}>
                          <CheckCircle size={14} color="#4ade80" strokeWidth={1.8} style={{ flexShrink:0 }} />
                          <div style={{ flex:1, minWidth:0 }}>
                            <p style={{ fontSize:13, fontWeight:500, color:"var(--t1)", marginBottom:3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                              {project.github.repoFullName}
                            </p>
                            <a href={project.github.repoUrl} target="_blank" rel="noopener noreferrer"
                              style={{ display:"inline-flex", alignItems:"center", gap:4, fontSize:11, color:"var(--t3)", textDecoration:"none", transition:"color .12s" }}
                              onMouseEnter={e => e.currentTarget.style.color="var(--t2)"}
                              onMouseLeave={e => e.currentTarget.style.color="var(--t3)"}>
                              <ExternalLink size={10} /> View on GitHub
                            </a>
                          </div>
                        </div>

                        {/* Info block */}
                        <div className="info-row">
                          <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                            <span>— Webhook auto-created on your repository</span>
                            <span>— Use <code className="code-tag">fixes #ISSUE_ID</code> in commits to link them</span>
                            <span>— Use <code className="code-tag">closes #ISSUE_ID</code> to auto-move issue to Done</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div style={{ display:"flex", gap:8 }}>
                          <button className="action-btn" onClick={handleChangeRepo}>
                            <RefreshCw size={13} strokeWidth={1.8} /> Change Repo
                          </button>
                          <button className="action-btn danger" onClick={handleDisconnect} disabled={disconnecting}>
                            {disconnecting
                              ? <><div className="spinner" style={{ width:12, height:12, border:"1.5px solid var(--border2)", borderTopColor:"var(--t3)", borderRadius:"50%" }} /> Disconnecting…</>
                              : <><Unlink size={13} strokeWidth={1.8} /> Disconnect</>
                            }
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ── Not connected ── */}
                    {!isConnected && !showRepoPicker && (
                      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:16, padding:"16px 0 8px" }}>
                        <div style={{ textAlign:"center" }}>
                          <p style={{ fontSize:13, color:"var(--t2)", marginBottom:5, letterSpacing:"-0.01em" }}>
                            No repository connected
                          </p>
                          <p style={{ fontSize:12, color:"var(--t3)", lineHeight:1.6 }}>
                            Connect your GitHub repo to automatically link commits to issues.
                          </p>
                        </div>
                        <button onClick={handleConnectGithub}
                          style={{ display:"flex", alignItems:"center", gap:8, background:"#ffffff", border:"none", borderRadius:9, padding:"9px 20px", color:"#000", fontSize:12.5, fontFamily:"var(--fn)", fontWeight:600, cursor:"pointer", transition:"opacity .15s, transform .12s" }}
                          onMouseEnter={e => { e.currentTarget.style.opacity="0.88"; e.currentTarget.style.transform="translateY(-1px)"; }}
                          onMouseLeave={e => { e.currentTarget.style.opacity="1"; e.currentTarget.style.transform="none"; }}>
                          <Github size={15} strokeWidth={2} /> Connect GitHub
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* ── Danger Zone ── */}
                <div className="section-card f2">
                  <div className="section-hdr">
                    <div style={{ width:32, height:32, borderRadius:8, background:"transparent", border:"1px solid rgba(252,129,129,0.15)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      <AlertCircle size={14} color="rgba(252,129,129,0.6)" strokeWidth={1.8} />
                    </div>
                    <div>
                      <p style={{ fontSize:13, fontWeight:500, color:"var(--t2)", marginBottom:2, letterSpacing:"-0.02em" }}>Danger Zone</p>
                      <p style={{ fontSize:11, color:"var(--t3)" }}>Irreversible actions — proceed with caution</p>
                    </div>
                  </div>
                  <div className="section-body">
                    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:16 }}>
                      <div>
                        <p style={{ fontSize:12.5, fontWeight:500, color:"var(--t2)", marginBottom:3 }}>Delete this project</p>
                        <p style={{ fontSize:11.5, color:"var(--t3)", lineHeight:1.55 }}>
                          Permanently removes the project and all its issues. This cannot be undone.
                        </p>
                      </div>
                      <button
                        onClick={handleDeleteProject}
                        disabled={deletingProject || loading}
                        style={{ flexShrink:0, padding:"8px 14px", borderRadius:8, background:"transparent", border:"1px solid rgba(252,129,129,0.2)", color:"rgba(252,129,129,0.7)", fontSize:12, fontFamily:"var(--fn)", cursor:"pointer", whiteSpace:"nowrap", transition:"all .15s" }}
                        onMouseEnter={e => { if (!deletingProject) { e.currentTarget.style.background="rgba(252,129,129,0.06)"; e.currentTarget.style.borderColor="rgba(252,129,129,0.35)"; e.currentTarget.style.color="#fc8181"; } }}
                        onMouseLeave={e => { if (!deletingProject) { e.currentTarget.style.background="transparent"; e.currentTarget.style.borderColor="rgba(252,129,129,0.2)"; e.currentTarget.style.color="rgba(252,129,129,0.7)"; } }}>
                        {deletingProject ? "Deleting..." : "Delete Project"}
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}