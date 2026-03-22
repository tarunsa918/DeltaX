"use client";
import Link from "next/link";
import { FileText, ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-black text-zinc-300 font-sans selection:bg-indigo-500/30 p-6 md:p-12 lg:p-24 relative overflow-hidden">
      {/* Background blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-600/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] rounded-full bg-indigo-600/5 blur-[120px]" />
      </div>

      <div className="max-w-3xl mx-auto relative z-10">
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-zinc-500 hover:text-white transition-colors mb-12 group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </Link>

        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <FileText className="text-emerald-400" size={24} />
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Terms of Service</h1>
        </div>

        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-semibold text-white mb-4">1. Acceptance of Terms</h2>
            <p className="leading-relaxed text-zinc-400">
              By accessing or using DeltaX, you agree to be bound by these Terms of Service and all applicable laws and regulations.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">2. Use License</h2>
            <p className="leading-relaxed text-zinc-400">
              Permission is granted to temporarily use DeltaX for personal or commercial project management purposes. This is the grant of a license, not a transfer of title.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">3. User Responsibilities</h2>
            <p className="leading-relaxed text-zinc-400">
              You are responsible for maintaining the confidentiality of your account and password and for restricting access to your computer. You agree to accept responsibility for all activities that occur under your account.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">4. Limitations</h2>
            <p className="leading-relaxed text-zinc-400">
              In no event shall DeltaX be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use DeltaX.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">5. Revisions</h2>
            <p className="leading-relaxed text-zinc-400">
              DeltaX may revise these Terms of Service at any time without notice. By using this website you are agreeing to be bound by the then current version of these terms.
            </p>
          </section>
        </div>

        <footer className="mt-20 pt-8 border-t border-white/5 text-sm text-zinc-500">
          Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </footer>
      </div>
    </div>
  );
}
