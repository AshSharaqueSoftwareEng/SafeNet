import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight, Sparkles, Shield, Chrome,
  Download, Lock, Zap, Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const STATS = [
  { value: "50K+",  label: "Organizations" },
  { value: "99.9%", label: "Uptime" },
  { value: "6",     label: "Detection Engines" },
  { value: "< 1s",  label: "Scan Time" },
];

export default function Hero() {
  return (
    <>
      {/* ── Main hero ── */}
      <section className="relative py-20 px-4 overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(124,58,237,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(124,58,237,0.04)_1px,transparent_1px)] bg-size-[48px_48px] pointer-events-none" />
        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-fuchsia-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto max-w-4xl text-center relative z-10">
          <Badge className="mb-6 inline-flex items-center gap-1.5 bg-violet-500/10 text-violet-300 border border-violet-500/30 hover:bg-violet-500/15 transition-colors px-3 py-1.5 text-[12px] font-semibold rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            Now with AI Assistant Support
          </Badge>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-[1.1] tracking-tight">
            Empower Your Team with{" "}
            <span className="bg-linear-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
              Cybersecurity Knowledge
            </span>
          </h1>

          <p className="text-[17px] text-white/50 mb-10 leading-relaxed max-w-2xl mx-auto">
            Join the movement to safeguard your organization against cyber threats.
            Comprehensive training, real-time protection, and AI-powered learning for modern teams.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-14">
            <a
              href="https://chromewebstore.google.com/detail/cyberguard-pro/mloniklcphfedcjnlnpjfnjikieogmdl"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                size="lg"
                className="bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold px-7 h-11 shadow-xl shadow-violet-900/50 transition-all duration-200 group"
              >
                <Chrome className="w-4 h-4 mr-2 transition-transform group-hover:-translate-y-0.5" />
                Get Extension
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </a>
            <Link href="/learn-more">
              <Button
                size="lg"
                variant="outline"
                className="border-white/10 text-white/60 hover:text-white hover:bg-white/5 bg-transparent font-semibold h-11 transition-all duration-200"
              >
                Learn More
              </Button>
            </Link>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/6 rounded-2xl overflow-hidden border border-white/6">
            {STATS.map(({ value, label }) => (
              <div key={label} className="bg-[#0d0523]/80 backdrop-blur-sm px-6 py-5 text-center">
                <p className="text-2xl font-bold text-white mb-0.5">{value}</p>
                <p className="text-[11px] text-white/35 font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CyberGuard Extension section ── */}
      <section className="py-16 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-br from-violet-600/5 via-transparent to-fuchsia-600/5 pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-violet-500/30 to-transparent" />

        <div className="container mx-auto max-w-6xl relative z-10">
          <div className="rounded-2xl border border-white/8 bg-white/2 backdrop-blur-sm overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2">

              {/* Left — copy */}
              <div className="p-8 sm:p-12 flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-900/50">
                    <Chrome className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-violet-400">
                    CyberGuard Pro Extension
                  </span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 leading-tight">
                  Real-time protection{" "}
                  <span className="bg-linear-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                    right in your browser
                  </span>
                </h2>

                <p className="text-white/40 text-[15px] leading-relaxed mb-8">
                  CyberGuard Pro scans every website you visit against 6 threat detection
                  engines — instantly blocking phishing, malware, and suspicious domains
                  before they reach you.
                </p>

                <div className="flex flex-wrap gap-2 mb-8">
                  {[
                    { icon: Shield, label: "Threat Detection" },
                    { icon: Zap,    label: "Instant Alerts"   },
                    { icon: Eye,    label: "Safe Browsing"    },
                    { icon: Lock,   label: "Zero Data Stored" },
                  ].map(({ icon: Icon, label }) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-[11px] font-semibold"
                    >
                      <Icon className="w-3 h-3 text-fuchsia-400" />
                      {label}
                    </span>
                  ))}
                </div>

                <p className="text-[11px] text-white/25 flex items-center gap-1.5">
                  <Shield className="w-3 h-3 text-fuchsia-400" />
                  Free forever · Works on Chrome · No account required
                </p>
              </div>

              {/* Right — visual */}
              <div className="relative bg-linear-to-br from-violet-600/10 to-fuchsia-600/5 p-8 sm:p-12 flex flex-col justify-center gap-3 border-t lg:border-t-0 lg:border-l border-white/6">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />

                {[
                  {
                    icon: "✅",
                    border: "border-emerald-500/25 bg-emerald-500/5",
                    titleCls: "text-emerald-400",
                    title: "Site is Safe",
                    sub: "google.com · Score 0/100",
                    badgeCls: "bg-emerald-500/15 text-emerald-300",
                    badge: "Clean",
                  },
                  {
                    icon: "🚨",
                    border: "border-red-500/25 bg-red-500/5",
                    titleCls: "text-red-400",
                    title: "Threat Detected",
                    sub: "paypa1.xyz · Score 80/100",
                    badgeCls: "bg-red-500/15 text-red-300",
                    badge: "Blocked",
                  },
                  {
                    icon: "⚠️",
                    border: "border-amber-500/25 bg-amber-500/5",
                    titleCls: "text-amber-400",
                    title: "Suspicious Site",
                    sub: "login.secure-bank.top · Score 50/100",
                    badgeCls: "bg-amber-500/15 text-amber-300",
                    badge: "Warning",
                  },
                ].map((card, i) => (
                  <div
                    key={i}
                    className={`relative z-10 rounded-xl border ${card.border} p-4 flex items-center gap-4`}
                  >
                    <span className="text-2xl shrink-0">{card.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-[13px] font-bold ${card.titleCls}`}>{card.title}</p>
                      <p className="text-[11px] text-white/30 mt-0.5 truncate">{card.sub}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${card.badgeCls}`}>
                      {card.badge}
                    </span>
                  </div>
                ))}

                <div className="relative z-10 flex items-center justify-center gap-2 mt-1">
                  <div className="flex -space-x-1">
                    {["🛡","🔍","🌐","🧬","📋","🔐"].map((e, i) => (
                      <span
                        key={i}
                        className="w-7 h-7 rounded-full bg-[#0d0523] border border-violet-500/20 flex items-center justify-center text-xs"
                      >
                        {e}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11px] text-white/30 font-medium">6 detection engines running</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>
    </>
  );
}
