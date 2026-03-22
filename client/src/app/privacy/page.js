"use client";
import Link from "next/link";
import { Shield, ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-black text-zinc-300 font-sans selection:bg-indigo-500/30 p-6 md:p-12 lg:p-24 relative overflow-hidden">
      {/* Background blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] rounded-full bg-purple-600/5 blur-[120px]" />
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
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <Shield className="text-indigo-400" size={24} />
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Privacy Policy</h1>
        </div>

        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-semibold text-white mb-4">1. Information We Collect</h2>
            <p className="leading-relaxed text-zinc-400">
              We collect information that you provide directly to us when you create an account, such as your name and email address. We also collect information about your usage of DeltaX to improve our services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">2. How We Use Your Information</h2>
            <p className="leading-relaxed text-zinc-400">
              Your information is used to provide and maintain our services, notify you about changes, and provide customer support. We do not sell your personal data to third parties.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">3. Data Security</h2>
            <p className="leading-relaxed text-zinc-400">
              We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, loss, or destruction. However, no method of transmission over the Internet is 100% secure.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-4">4. Your Rights</h2>
            <p className="leading-relaxed text-zinc-400">
              You have the right to access, correct, or delete your personal information. If you have any questions about your data, please contact our support team.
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
