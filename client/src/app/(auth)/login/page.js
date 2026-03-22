"use client";
import { useState, Suspense ,useEffect} from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";
import api from "@/lib/axios";
import { Bug, Mail, Lock, KeyRound, Loader2, ArrowRight } from "lucide-react";

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

function InputField({ icon: Icon, type, value, onChange, placeholder, required, label, rightElement }) {
  return (
    <div className="mb-5 relative group">
      <div className="flex justify-between items-center mb-2">
        <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">{label}</label>
        {rightElement}
      </div>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-indigo-400 transition-colors">
          <Icon size={18} />
        </div>
        <input
          type={type}
          required={required}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl py-3.5 pl-11 pr-4 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:bg-indigo-500/[0.03] focus:ring-1 focus:ring-indigo-500/50 transition-all duration-300 text-sm"
        />
      </div>
    </div>
  );
}

function SubmitButton({ loading, text, children }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full h-12 mt-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_0_20px_-5px_var(--color-indigo-500)] hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100 disabled:hover:shadow-none transition-all duration-300"
    >
      {loading ? <Loader2 className="animate-spin" size={18} /> : (children || text)}
    </button>
  );
}

function SplitLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-black font-sans text-white flex relative overflow-hidden selection:bg-indigo-500/30">
      {/* Left side: Brand / Aesthetic */}
      <div className="hidden lg:flex w-1/2 relative bg-zinc-950 flex-col justify-between p-12 border-r border-white/5">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/10 pointer-events-none" />
        <div className="absolute top-[10%] left-[10%] w-[500px] h-[500px] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[0%] right-[10%] w-[400px] h-[400px] rounded-full bg-purple-600/10 blur-[120px] pointer-events-none" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
        
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-2 group">
            <div className="w-10 h-10 rounded-xl bg-black border border-white/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <span className="text-white font-bold text-xl leading-none tracking-tighter">ΔX</span>
            </div>
            <span className="text-2xl font-bold tracking-tight text-white">DeltaX</span>
          </Link>
        </div>

        <div className="relative z-10 max-w-lg mb-20 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-6 text-xs font-semibold uppercase tracking-wider">
            Workspace Access
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-6">
            Welcome back to your command center.
          </h1>
          <p className="text-lg text-zinc-400 leading-relaxed">
            Sign in to continue tracking bugs, managing sprints, and collaborating with your team seamlessly.
          </p>
        </div>
        
        <div className="relative z-10 flex items-center gap-4 text-sm font-medium text-zinc-500">
          <span>© {new Date().getFullYear()} DeltaX</span>
          <span className="w-1 h-1 rounded-full bg-zinc-700"></span>
          <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
          <span className="w-1 h-1 rounded-full bg-zinc-700"></span>
          <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
        </div>
      </div>

      {/* Right side: Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        <div className="w-full max-w-[440px] relative z-10">
          
          <div className="lg:hidden text-center mb-10">
             <Link href="/" className="inline-flex items-center gap-2.5 mb-2 group">
              <div className="w-10 h-10 rounded-xl bg-black border border-white/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <span className="text-white font-bold text-xl leading-none tracking-tighter">ΔX</span>
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">DeltaX</span>
            </Link>
          </div>

          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-white tracking-tight mb-2">{title}</h2>
            <p className="text-zinc-400">{subtitle}</p>
          </div>

          {children}

        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(20px); filter: blur(4px); }
          100% { opacity: 1; transform: translateY(0); filter: blur(0px); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
          opacity: 0;
        }
      `}} />
    </div>
  );
}


function LoginForm() {
  const { login,user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";
  // ── login state ───────────────────────────────────────────────
  const [form,    setForm]    = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  // ── forgot-password multi-step state ─────────────────────────
  // step: "login" | "forgot" | "otp" | "reset"
  const [step,       setStep]       = useState("login");
  const [fpEmail,    setFpEmail]    = useState("");
  const [fpOtp,      setFpOtp]      = useState("");
  const [fpPassword, setFpPassword] = useState("");
  const [fpLoading,  setFpLoading]  = useState(false);

  useEffect(() => {
  if (user) router.replace("/dashboard");
}, [user]);

  // ── login submit ──────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success("Welcome back!");
      router.push(redirect);
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally { setLoading(false); }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google`;
  };

  // ── Step 1: send OTP to email ─────────────────────────────────
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setFpLoading(true);
    try {
      await api.post("/auth/forgot-password", { email: fpEmail });
      toast.success("Code sent! Check your email");
      setStep("otp");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send code");
    } finally { setFpLoading(false); }
  };

  // ── Step 2: verify OTP ────────────────────────────────────────
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setFpLoading(true);
    try {
      await api.post("/auth/verify-otp", { email: fpEmail, otp: fpOtp });
      toast.success("Code verified!");
      setStep("reset");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid code");
    } finally { setFpLoading(false); }
  };

  // ── Step 3: reset password ────────────────────────────────────
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (fpPassword.length < 8)
      return toast.error("Password must be at least 8 characters");
    if (!/[^A-Za-z0-9]/.test(fpPassword))
      return toast.error("Password must contain at least one special character");

    setFpLoading(true);
    try {
      await api.post("/auth/reset-password", {
        email: fpEmail,
        otp: fpOtp,
        newPassword: fpPassword,
      });
      toast.success("Password reset! Please sign in");
      setStep("login");
      setFpEmail(""); setFpOtp(""); setFpPassword("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Reset failed");
    } finally { setFpLoading(false); }
  };

  // ── STEP: login ───────────────────────────────────────────────
  if (step === "login") return (
    <SplitLayout title="Sign in to DeltaX" subtitle="Enter your details to access your dashboard.">
        
      {/* Google Login */}
      <button 
        onClick={handleGoogleLogin}
        className="w-full flex items-center justify-center gap-3 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/20 text-white rounded-xl py-3.5 px-4 mb-6 transition-all duration-300 font-medium text-sm group"
      >
        <div className="group-hover:scale-110 transition-transform duration-300">
          <GoogleIcon />
        </div>
          Continue with Google
      </button>

      {/* Divider */}
      <div className="flex items-center gap-4 mb-6 relative">
        <div className="flex-1 h-px bg-white/[0.06]"></div>
        <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider bg-black px-2 relative z-10">Or continue with</span>
        <div className="flex-1 h-px bg-white/[0.06]"></div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <InputField 
          icon={Mail} label="Email Address" type="email" 
          placeholder="you@example.com" required 
          value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} 
        />

        <InputField 
          icon={Lock} label="Password" type="password" 
          placeholder="••••••••" required 
          value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
          rightElement={
            <button
              type="button"
              onClick={() => { setFpEmail(form.email); setStep("forgot"); }}
              className="text-indigo-400 hover:text-indigo-300 text-xs font-semibold hover:underline transition-colors focus:outline-none"
            >
              Forgot password?
            </button>
          }
        />

        <SubmitButton loading={loading}>
          Sign In <ArrowRight size={16} className="-mr-1" />
        </SubmitButton>
      </form>

      <p className="mt-8 text-sm text-zinc-400 text-center lg:text-left">
        Don't have an account?{" "}
        <Link href="/register" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
          Create an account
        </Link>
      </p>
    </SplitLayout>
  );

  // ── STEP: forgot — enter email ────────────────────────────────
  if (step === "forgot") return (
    <SplitLayout title="Forgot password?" subtitle="We'll send a 6-digit code to your email.">
      <form onSubmit={handleSendOtp}>
        <InputField 
          icon={Mail} label="Email Address" type="email" 
          placeholder="you@example.com" required 
          value={fpEmail} onChange={e => setFpEmail(e.target.value)} 
        />
        <SubmitButton loading={fpLoading} text="Send Code" />
      </form>
      <div className="mt-8 text-center lg:text-left">
        <button onClick={() => setStep("login")} className="text-sm font-semibold text-zinc-400 hover:text-white transition-colors focus:outline-none">
          ← Back to log in
        </button>
      </div>
    </SplitLayout>
  );

  // ── STEP: otp — enter 6-digit code ───────────────────────────
  if (step === "otp") return (
    <SplitLayout title="Check your email" subtitle={`We sent a 6-digit verification code to ${fpEmail}`}>
      <form onSubmit={handleVerifyOtp}>
        <div className="mb-6 group">
          <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 block">6-digit code</label>
          <input
            type="text" required value={fpOtp} maxLength={6}
            onChange={e => setFpOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="123456"
            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl py-4 text-center text-3xl tracking-[0.5em] text-white placeholder:text-zinc-700 focus:outline-none focus:border-indigo-500/50 focus:bg-indigo-500/[0.03] focus:ring-1 focus:ring-indigo-500/50 transition-all duration-300"
            autoFocus
          />
        </div>
        <SubmitButton loading={fpLoading || fpOtp.length < 6} text="Verify Code" />
      </form>
      <p className="mt-8 text-sm text-zinc-400 text-center lg:text-left">
        Didn't receive it?{" "}
        <button onClick={handleSendOtp} className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors focus:outline-none">
          Click to resend
        </button>
      </p>
    </SplitLayout>
  );

  // ── STEP: reset — set new password ───────────────────────────
  if (step === "reset") return (
    <SplitLayout title="Set new password" subtitle="Choose a strong password for your account.">
      <form onSubmit={handleResetPassword}>
        <InputField 
          icon={KeyRound} label="New Password" type="password" 
          placeholder="••••••••" required 
          value={fpPassword} onChange={e => setFpPassword(e.target.value)} 
        />
        <p className="text-xs text-zinc-500 mb-6 leading-relaxed -mt-2">
          Min 8 characters · at least one special character (!@#$%^&*…)
        </p>
        <SubmitButton loading={fpLoading} text="Reset Password" />
      </form>
    </SplitLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-500" size={32} />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}