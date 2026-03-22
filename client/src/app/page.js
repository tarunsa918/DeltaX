"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { 
  Bug, KanbanSquare, Users, BellDot, Search, BarChart3, 
  ArrowRight, CheckCircle2, Sparkles, Zap, Shield, Globe, GitCommit, Bot
} from "lucide-react";

function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { 
      if (e.isIntersecting) {
        setInView(true);
      }
    }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function AnimatedCounter({ to, suffix = "" }) {
  const [val, setVal] = useState(0);
  const [ref, inView] = useInView(0.5);
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2500;
    const startTime = performance.now();
    
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setVal(Math.floor(easeProgress * to));
      if (progress < 1) requestAnimationFrame(animate);
      else setVal(to);
    };
    requestAnimationFrame(animate);
  }, [inView, to]);
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const features = [
    { icon: <Bug size={24} className="text-rose-400 group-hover:scale-110 transition-transform" />, title: "Bug Tracking", desc: "Log, categorize and prioritize bugs with rich details. Never lose track of an issue again with our smart tagging system." },
    { icon: <GitCommit size={24} className="text-orange-400 group-hover:scale-110 transition-transform" />, title: "Git Integration", desc: "Link commits directly to issues from VS Code. Use smart references like 'fixes BUG-123' to automatically transition issue statuses to done." },
    { icon: <Bot size={24} className="text-cyan-400 group-hover:scale-110 transition-transform" />, title: "Ask AI", desc: "Get instant help from our integrated AI Assistant. Analyze issues, summarize discussions, and find solutions right from the issue detail page." },
    { icon: <KanbanSquare size={24} className="text-indigo-400 group-hover:scale-110 transition-transform" />, title: "Project Management", desc: "Organize work into projects with Kanban boards, sprints and milestones. Ship faster with a bird's-eye view of progress." },
    { icon: <Users size={24} className="text-emerald-400 group-hover:scale-110 transition-transform" />, title: "Team Collaboration", desc: "Invite teammates, assign issues and comment in real-time. Everyone stays aligned without drowning in email chains." },
    { icon: <Search size={24} className="text-blue-400 group-hover:scale-110 transition-transform" />, title: "Powerful Search", desc: "Find any issue or project in milliseconds with our global search. Filter by type, priority, assignee and more." },
  ];

  const steps = [
    { title: "Create your workspace", desc: "Sign up in seconds and create a dedicated workspace for your team. Zero setup fees." },
    { title: "Invite your team", desc: "Bring your developers, designers, and PMs together. Assign roles and permissions." },
    { title: "Log & track issues", desc: "Start creating projects, logging bugs, and moving tickets across your custom workflows." },
    { title: "Ship faster together", desc: "Watch your velocity increase as you untangle the mess and focus on what matters: shipping." },
  ];

  return (
    <div className="min-h-screen bg-black text-zinc-300 font-sans selection:bg-indigo-500/30 overflow-x-hidden w-full relative">
      
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[120px]" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
      </div>

      {/* Navbar Overlay */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-700 ease-in-out ${scrolled ? 'bg-black/60 backdrop-blur-xl border-b border-white/5 py-4' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl w-full mx-auto pl-4 pr-6 sm:px-6 md:px-12 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-black border border-white/20 flex items-center justify-center">
              <span className="text-white font-bold text-base sm:text-lg leading-none tracking-tighter">ΔX</span>
            </div>
            <span className="text-lg sm:text-xl font-bold text-white tracking-tight">DeltaX</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">How it works</a>
            <a href="#stats" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">Stats</a>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-zinc-300 hover:text-white transition-colors hidden sm:block">
              Sign in
            </Link>
            <Link href="/register" className="text-[12px] sm:text-sm font-medium bg-white text-black px-3.5 sm:px-5 py-1.5 sm:py-2.5 rounded-full hover:scale-105 transition-all flex items-center gap-1 sm:gap-2 group shadow-[0_0_20px_-5px_rgba(255,255,255,0.4)] whitespace-nowrap max-md:mr-2">
              Get Started <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform sm:w-4 sm:h-4" />
            </Link>
          </div>
        </div>
      </nav>

      <main className="relative z-10 flex flex-col pt-32 pb-16">
        {/* HERO SECTION */}
        <section className="relative w-full max-w-7xl mx-auto px-6 md:px-12 pt-20 pb-32 flex flex-col items-center text-center">
            
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-sm animate-fade-in-up">
              <Sparkles size={14} className="text-indigo-400" />
              <span className="text-xs font-medium text-zinc-300 uppercase tracking-wider">DeltaX 2.0 is live</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-black tracking-tighter text-white mb-8 leading-[1.05] animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              Where bugs go <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 drop-shadow-sm">
                to be resolved.
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mb-12 animate-fade-in-up leading-relaxed" style={{ animationDelay: '200ms' }}>
              The beautiful, lightning-fast issue tracker designed for modern software teams. Say goodbye to clutter and hello to streamlined shipping.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-4 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
              <Link href="/register" className="h-[52px] sm:h-14 px-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 hover:shadow-[0_0_40px_-10px_var(--color-indigo-500)] hover:scale-[1.03] transition-all duration-500 ease-out text-base md:text-lg group">
                Start Building Free <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform duration-500" />
              </Link>
              <Link href="#features" className="h-[52px] sm:h-14 px-8 rounded-full bg-white/5 border border-white/10 text-white font-semibold flex items-center justify-center hover:bg-white/10 transition-all duration-500 ease-out text-base md:text-lg">
                Explore Features
              </Link>
            </div>
            
            <div className="mt-20 sm:mt-28 w-full max-w-5xl rounded-2xl overflow-hidden border border-white/10 bg-black/60 backdrop-blur-xl shadow-2xl shadow-indigo-500/10 animate-fade-in-up relative" style={{ animationDelay: '400ms' }}>
              
              {/* Inner subtle glow */}
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none"></div>
              
              {/* Mock App UI */}
              <div className="flex items-center px-4 py-3 border-b border-white/5 bg-black/80 relative z-10">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
                </div>
                <div className="mx-auto bg-white/5 text-zinc-400 text-xs px-4 py-1.5 rounded-md flex items-center gap-2">
                  <Shield size={12} /> app.deltax.dev
                </div>
              </div>
              <div className="p-6 md:p-10 text-left grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
                  <div className="col-span-1 hidden md:flex flex-col gap-2">
                    <div className="h-4 w-24 bg-white/10 rounded mb-4"></div>
                    <div className="h-9 w-full bg-indigo-500/10 text-indigo-400 rounded-lg flex items-center px-3 text-sm font-medium border border-indigo-500/20"><KanbanSquare size={16} className="mr-3"/> Board</div>
                    <div className="h-9 w-full bg-transparent hover:bg-white/5 text-zinc-400 rounded-lg flex items-center px-3 text-sm font-medium transition-colors cursor-pointer"><Bug size={16} className="mr-3"/> Issues</div>
                    <div className="h-9 w-full bg-transparent hover:bg-white/5 text-zinc-400 rounded-lg flex items-center px-3 text-sm font-medium transition-colors cursor-pointer"><Users size={16} className="mr-3"/> Team</div>
                  </div>
                  <div className="col-span-3 flex flex-col gap-4">
                    <div className="flex justify-between items-center mb-2">
                      <div className="text-xl font-bold text-white tracking-tight">Active Sprint</div>
                      <div className="h-8 w-24 bg-white/10 rounded-lg"></div>
                    </div>
                    {/* Mock Cards */}
                    <div className="w-full bg-white/[0.03] border border-white/5 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.06] transition-colors cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/20"><Bug size={18}/></div>
                        <div>
                          <div className="text-zinc-200 font-medium text-sm group-hover:text-white transition-colors">Fix authentication flow timeout</div>
                          <div className="text-zinc-500 text-xs mt-1">BUG-412 • High Priority</div>
                        </div>
                      </div>
                      <div className="px-3 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-medium border border-indigo-500/20 w-fit">In Progress</div>
                    </div>
                    <div className="w-full bg-white/[0.03] border border-white/5 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.06] transition-colors cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20"><CheckCircle2 size={18}/></div>
                        <div>
                          <div className="text-zinc-200 font-medium text-sm group-hover:text-white transition-colors">Design new landing page</div>
                          <div className="text-zinc-500 text-xs mt-1">TSK-881 • Medium Priority</div>
                        </div>
                      </div>
                      <div className="px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-medium border border-emerald-500/20 w-fit">Done</div>
                    </div>
                  </div>
              </div>
            </div>
        </section>

        {/* STATS */}
        <section id="stats" className="border-y border-white/5 bg-white/[0.01]">
          <div className="max-w-7xl mx-auto px-6 py-20 grid grid-cols-2 md:grid-cols-4 gap-8 md:divide-x divide-white/5">
            {[
              { val: 15400, suffix: "+", label: "Issues Resolved" },
              { val: 2300,  suffix: "+", label: "Active Teams" },
              { val: 99.9,  suffix: "%", label: "Uptime" },
              { val: 4.9,   suffix: "/5", label: "User Rating" },
            ].map((s, i) => (
              <div key={i} className="flex flex-col items-center justify-center text-center px-4 group">
                <div className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-zinc-500 mb-2 tracking-tight group-hover:scale-110 transition-transform duration-300">
                  <AnimatedCounter to={s.val} suffix={s.suffix} />
                </div>
                <div className="text-sm text-zinc-500 font-medium uppercase tracking-widest">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="py-32 w-full max-w-7xl mx-auto px-6 md:px-12 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 blur-[150px] rounded-full pointer-events-none"></div>
          
          <div className="text-center max-w-3xl mx-auto mb-20 relative">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 mb-6 text-xs font-semibold uppercase tracking-wider">Features</div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-white mb-6">
              Everything you need, <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-500 to-zinc-700">nothing you don't.</span>
            </h2>
            <p className="text-lg text-zinc-400 leading-relaxed">
              DeltaX is engineered for focus. We strip away the unnecessary bloat found in legacy tools, leaving you with a clean, powerful interface that just works.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative">
            {features.map((f, i) => (
              <FeatureCard key={i} icon={f.icon} title={f.title} desc={f.desc} delay={i * 100} />
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="py-32 border-t border-white/5 relative bg-white/[0.01] overflow-hidden">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/10 blur-[150px] rounded-full pointer-events-none translate-x-1/3 -translate-y-1/3"></div>
          
          <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row gap-20 items-center">
            <div className="flex-1 w-full relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-6 text-xs font-semibold uppercase tracking-wider">How it works</div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-6">Stop fighting your tools and start fighting bugs.</h2>
              <p className="text-lg text-zinc-400 mb-12">Our streamlined workflow gets out of your way, so you can focus on building incredible software.</p>
              
              <div className="flex flex-col gap-10 relative before:absolute before:inset-y-2 before:left-[23px] before:w-[2px] before:bg-white/5">
                {steps.map((s, i) => (
                  <StepItem key={i} num={i + 1} title={s.title} desc={s.desc} delay={i * 150} />
                ))}
              </div>
            </div>
            
            <div className="flex-1 w-full relative z-10">
              <div className="relative rounded-3xl border border-white/10 bg-black p-8 shadow-[0_0_50px_-12px_var(--color-indigo-500)] overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent"></div>
                  <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
                  <div className="w-full relative flex justify-between items-center mb-6 pb-6 border-b border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 p-[2px]">
                        <div className="w-full h-full bg-[#0a0a0a] rounded-full border border-black/50 overflow-hidden">
                          {/* Avatar Mock */}
                          <div className="w-full h-full bg-indigo-500/30"></div>
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">Alex Developer</div>
                        <div className="text-xs text-zinc-500">assigned an issue to you</div>
                      </div>
                    </div>
                    <div className="text-xs text-zinc-500">Just now</div>
                  </div>
                  <div className="relative bg-white/5 border border-white/10 rounded-2xl p-6 group-hover:bg-white/10 group-hover:scale-[1.02] transition-all duration-500 ease-out cursor-pointer shadow-lg shadow-black/50">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="p-1.5 bg-rose-500/20 rounded-md">
                        <Bug size={16} className="text-rose-400" />
                      </div>
                      <span className="text-white font-medium text-base">Critical: Memory leak in worker node</span>
                    </div>
                    <p className="text-sm text-zinc-400 mb-5 leading-relaxed">
                       I've attached the heap dump. We're seeing crashes every 4 hours in production. Needs immediate attention! Attached logs from Datadog...
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1.5 rounded border border-rose-500/20 bg-rose-500/10 text-rose-400 text-xs font-semibold uppercase tracking-wider">Urgent</span>
                      <span className="px-2.5 py-1.5 rounded border border-white/10 bg-white/5 text-zinc-300 text-xs font-semibold uppercase tracking-wider">Backend</span>
                    </div>
                  </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-40 relative px-6 text-center border-t border-white/5 overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[800px] h-[500px] bg-gradient-to-r from-indigo-600/20 to-purple-600/20 blur-[120px] rounded-full pointer-events-none"></div>
            <div className="relative z-10 w-20 h-20 mx-auto bg-gradient-to-br from-indigo-500 to-purple-600 p-[1px] rounded-3xl mb-8 rotate-3">
              <div className="w-full h-full bg-black rounded-[23px] flex items-center justify-center">
                <Zap size={32} className="text-white" />
              </div>
            </div>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight text-white mb-6 relative">Ready to squash some bugs?</h2>
            <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-12 relative">
              Join thousands of developers shipping better software, faster. Free forever for individuals and small teams.
            </p>
            <div className="relative">
              <Link href="/register" className="inline-flex h-16 items-center justify-center px-10 rounded-full bg-white text-black font-bold text-lg hover:scale-105 transition-all duration-500 ease-out shadow-[0_0_40px_-5px_rgba(255,255,255,0.4)] hover:shadow-[0_0_60px_-5px_rgba(255,255,255,0.6)] group">
                Get Started for Free <Sparkles size={18} className="ml-2 transition-transform duration-500 ease-out group-hover:rotate-12 group-hover:scale-110"/>
              </Link>
            </div>
        </section>
      </main>

      <footer className="border-t border-white/5 py-12 bg-black relative z-10">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-black border border-white/20 flex items-center justify-center">
              <span className="text-white font-bold text-base leading-none tracking-tighter">ΔX</span>
            </div>
            <span className="font-bold text-white text-lg tracking-tight">DeltaX</span>
          </div>
          <div className="text-zinc-500 text-sm font-medium tracking-wide">© {new Date().getFullYear()} DeltaX, Inc. All rights reserved.</div>
          <div className="flex items-center gap-6">
            <Link href="#" className="text-zinc-500 hover:text-white transition-colors"><Globe size={18}/></Link>
            <Link href="/terms" className="text-sm font-medium text-zinc-500 hover:text-white transition-colors">Terms</Link>
            <Link href="/privacy" className="text-sm font-medium text-zinc-500 hover:text-white transition-colors">Privacy</Link>
          </div>
        </div>
      </footer>

      {/* Global Styles Addition for Animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(40px); filter: blur(8px); }
          100% { opacity: 1; transform: translateY(0); filter: blur(0px); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
          opacity: 0;
        }
      `}} />
    </div>
  );
}

function FeatureCard({ icon, title, desc, delay }) {
  const [ref, inView] = useInView();
  return (
    <div 
      ref={ref}
      className={`p-8 rounded-3xl bg-white/[0.015] border border-white/[0.03] hover:bg-white/[0.03] hover:border-white/10 transition-all ease-out group ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16'}`}
      style={{ transitionDuration: '1000ms', transitionDelay: `${delay}ms` }}
    >
      <div className="w-14 h-14 rounded-2xl bg-white/[0.02] border border-white/[0.05] flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-white/[0.05] transition-all duration-500 ease-out shadow-inner">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-white mb-3 group-hover:text-indigo-200 transition-colors duration-500">{title}</h3>
      <p className="text-zinc-400 leading-relaxed text-sm font-medium">{desc}</p>
    </div>
  );
}

function StepItem({ num, title, desc, delay }) {
  const [ref, inView] = useInView();
  return (
    <div 
      ref={ref}
      className={`flex gap-8 relative ${inView ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-16'} transition-all duration-1000 ease-out group cursor-default`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="w-12 h-12 rounded-full bg-black border-[2px] border-white/10 flex items-center justify-center font-bold text-zinc-500 shrink-0 z-10 group-hover:border-indigo-500 group-hover:text-indigo-400 group-hover:shadow-[0_0_20px_-5px_var(--color-indigo-500)] transition-all duration-500 ease-out">
        {num}
      </div>
      <div className="pt-1">
        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-200 transition-colors duration-500">{title}</h3>
        <p className="text-zinc-400 text-base leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}