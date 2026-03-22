"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";
import api from "@/lib/axios";

import { useEffect } from "react"; // add useEffect
import { Eye, EyeOff, Bug, Mail, Lock, User, Loader2, ArrowRight } from "lucide-react";

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

// password strength meter
const getStrength = (pw) => {
  if (!pw) return null;
  let score = 0;
  if (pw.length >= 8)           score++;
  if (/[A-Z]/.test(pw))         score++;
  if (/[0-9]/.test(pw))         score++;
  if (/[^A-Za-z0-9]/.test(pw))  score++;
  if (score <= 1) return { label: "Weak",   color: "bg-rose-500", text: "text-rose-400", width: "w-1/4"  };
  if (score === 2) return { label: "Fair",   color: "bg-amber-500", text: "text-amber-400", width: "w-2/4"  };
  if (score === 3) return { label: "Good",   color: "bg-indigo-500", text: "text-indigo-400", width: "w-3/4"  };
  return              { label: "Strong", color: "bg-emerald-500", text: "text-emerald-400", width: "w-full" };
};

// Wide split screen layout
function SplitLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-black font-sans text-white flex relative overflow-hidden selection:bg-emerald-500/30">
      {/* Left side: Brand / Aesthetic */}
      <div className="hidden lg:flex w-1/2 relative bg-zinc-950 flex-col justify-between p-12 border-r border-white/5">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-indigo-500/10 pointer-events-none" />
        <div className="absolute top-[10%] left-[10%] w-[500px] h-[500px] rounded-full bg-emerald-600/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[0%] right-[10%] w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />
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
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-6 text-xs font-semibold uppercase tracking-wider">
            Start shipping faster
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-6">
            Join the fastest issue tracker on earth.
          </h1>
          <p className="text-lg text-zinc-400 leading-relaxed">
            Create an account to bring your team together, organize your work, and ship incredible software.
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

function InputField({ icon: Icon, type, value, onChange, placeholder, required, label, rightElement }) {
  return (
    <div className="mb-5 relative group">
      <div className="flex justify-between items-center mb-2">
        <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">{label}</label>
      </div>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-emerald-400 transition-colors">
          <Icon size={18} />
        </div>
        <input
          type={type}
          required={required}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl py-3.5 pl-11 pr-11 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:bg-emerald-500/[0.03] focus:ring-1 focus:ring-emerald-500/50 transition-all duration-300 text-sm"
        />
        {rightElement}
      </div>
    </div>
  );
}

function SubmitButton({ loading, disabled, text, children }) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="w-full h-12 mt-2 bg-gradient-to-r from-emerald-500 to-indigo-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_0_20px_-5px_var(--color-emerald-500)] hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100 disabled:hover:shadow-none transition-all duration-300"
    >
      {loading ? <Loader2 className="animate-spin" size={18} /> : (children || text)}
    </button>
  );
}

export default function RegisterPage() {
  const { register ,user} = useAuth();
  const router = useRouter();

 useEffect(() => {
  if (user) router.replace("/dashboard");
}, [user]);




  // ── form state ────────────────────────────────────────────────
  const [form,       setForm]       = useState({ name: "", email: "", password: "" });
  const [showPw,     setShowPw]     = useState(false);
  const [loading,    setLoading]    = useState(false);

  // ── email verification state ──────────────────────────────────
  // step: "form" | "otp" 
  const [step,       setStep]       = useState("form");
  const [otp,        setOtp]        = useState("");
  const [otpLoading, setOtpLoading] = useState(false);

  const strength = getStrength(form.password);

  const handleGoogleLogin = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google`;
  };

  // ── Step 1: validate form then send OTP ───────────────────────
  const handleSendOtp = async (e) => {
    e.preventDefault();

    if (form.password.length < 8)
      return toast.error("Password must be at least 8 characters");
    if (!/[^A-Za-z0-9]/.test(form.password))
      return toast.error("Password must contain at least one special character");

    setOtpLoading(true);
    try {
      await api.post("/auth/send-verify-otp", { email: form.email });
      toast.success("Verification code sent to your email!");
      setStep("otp");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send code");
    } finally { setOtpLoading(false); }
  };

  // ── Step 2: verify OTP then register ─────────────────────────
  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // first verify the OTP
      await api.post("/auth/verify-email-otp", { email: form.email, otp });

      // OTP valid — now register
      await register(form.name, form.email, form.password);
      toast.success("Account created!");
      router.push("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Verification failed");
    } finally { setLoading(false); }
  };

  // ── resend OTP ────────────────────────────────────────────────
  const handleResend = async () => {
    setOtpLoading(true);
    try {
      await api.post("/auth/send-verify-otp", { email: form.email });
      toast.success("New code sent!");
      setOtp("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend");
    } finally { setOtpLoading(false); }
  };


  // ── STEP: otp verification ────────────────────────────────────
  if (step === "otp") return (
    <SplitLayout title="Check your email" subtitle={`We've sent a 6-digit verification code to ${form.email}`}>
      <form onSubmit={handleVerifyAndRegister}>
        <div className="mb-6 group">
          <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 block">6-digit code</label>
          <input
            type="text" required value={otp} maxLength={6}
            onChange={e => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="123456"
            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl py-4 text-center text-3xl tracking-[0.5em] text-white placeholder:text-zinc-700 focus:outline-none focus:border-emerald-500/50 focus:bg-emerald-500/[0.03] focus:ring-1 focus:ring-emerald-500/50 transition-all duration-300"
            autoFocus
          />
        </div>

        <SubmitButton loading={loading} disabled={otp.length < 6} text="Verify & Create Account" />
      </form>

      <p className="mt-8 text-sm text-zinc-400 text-center lg:text-left">
        Didn't receive it?{" "}
        <button onClick={handleResend} disabled={otpLoading} className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors disabled:opacity-50">
          {otpLoading ? "Sending…" : "Click to resend"}
        </button>
      </p>
      <div className="mt-3 text-center lg:text-left">
        <button onClick={() => { setStep("form"); setOtp(""); }} className="text-sm font-semibold text-zinc-500 hover:text-white transition-colors">
          ← Change email address
        </button>
      </div>
    </SplitLayout>
  );

  // ── STEP: registration form ───────────────────────────────────
  return (
    <SplitLayout title="Create an account" subtitle="Join DeltaX to start tracking bugs your way.">
      {/* Google */}
      <button 
        onClick={handleGoogleLogin}
        className="w-full flex items-center justify-center gap-3 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/20 text-white rounded-xl py-3.5 px-4 mb-6 transition-all duration-300 font-medium text-sm group"
      >
        <div className="group-hover:scale-110 transition-transform duration-300">
          <GoogleIcon />
        </div>
          Sign up with Google
      </button>

      {/* Divider */}
      <div className="flex items-center gap-4 mb-6 relative">
        <div className="flex-1 h-px bg-white/[0.06]"></div>
        <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider bg-black px-2 relative z-10">Or register with email</span>
        <div className="flex-1 h-px bg-white/[0.06]"></div>
      </div>

      {/* Form */}
      <form onSubmit={handleSendOtp}>
        <InputField 
          icon={User} label="Full Name" type="text" 
          placeholder="John Doe" required 
          value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} 
        />

        <InputField 
          icon={Mail} label="Email Address" type="email" 
          placeholder="you@example.com" required 
          value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} 
        />

        <InputField 
          icon={Lock} label="Password" type={showPw ? "text" : "password"} 
          placeholder="••••••••" required 
          value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPw(p => !p)}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none"
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
        />

        {/* Password strength bar */}
        {form.password && strength ? (
          <div className="mb-6 animate-in fade-in duration-300">
            <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden mb-2">
              <div className={`h-full ${strength.width} ${strength.color} rounded-full transition-all duration-500 ease-out`} />
            </div>
            <span className={`text-xs font-semibold ${strength.text}`}>{strength.label} password</span>
          </div>
        ) : (
          <div className="h-1.5 mb-6" /> // spacer
        )}

        <SubmitButton loading={otpLoading}>
          Create Account <ArrowRight size={16} className="-mr-1" />
        </SubmitButton>
      </form>

      <div className="mt-8 flex flex-col sm:flex-row items-center justify-between text-sm">
         <p className="text-zinc-500 mb-4 sm:mb-0 text-center lg:text-left text-xs max-w-[200px]">
            By continuing, you agree to our <Link href="/terms" className="text-zinc-400 hover:text-white transition-colors">Terms of Service</Link> and <Link href="/privacy" className="text-zinc-400 hover:text-white transition-colors">Privacy Policy</Link>.
          </p>
         <p className="text-zinc-400">
          Already have an account?{" "}
          <Link href="/login" className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
            Sign in
          </Link>
        </p>
      </div>

    </SplitLayout>
  );
}