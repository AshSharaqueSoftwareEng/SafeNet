"use client";

import React, { useState, useRef } from "react";
import {
  Shield, Search, AlertTriangle, CheckCircle, XCircle,
  Loader2, ExternalLink, ArrowLeft, Cpu, Wifi,
} from "lucide-react";
import Link from "next/link";

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

interface EngineFinding {
  engine: string;
  type: "remote" | "local";
  status: "threat" | "clean" | "unavailable";
  severity: "high" | "medium" | "low" | null;
  threatType: string | null;
  description: string | null;
}

interface CheckResult {
  url: string;
  domain: string;
  isSafe: boolean;
  severity: "safe" | "low" | "medium" | "high";
  score: number;
  engines: EngineFinding[];
}

const VERDICT = {
  safe:   { label: "Safe",        bg: "bg-emerald-500/10", border: "border-emerald-500/25", text: "text-emerald-400", bar: "bg-emerald-500", Icon: CheckCircle  },
  low:    { label: "Low Risk",    bg: "bg-yellow-500/10",  border: "border-yellow-500/25",  text: "text-yellow-400",  bar: "bg-yellow-500",  Icon: AlertTriangle },
  medium: { label: "Medium Risk", bg: "bg-orange-500/10",  border: "border-orange-500/25",  text: "text-orange-400",  bar: "bg-orange-500",  Icon: AlertTriangle },
  high:   { label: "High Risk",   bg: "bg-red-500/10",     border: "border-red-500/25",     text: "text-red-400",     bar: "bg-red-500",     Icon: XCircle       },
};

const SEV_PILL: Record<string, string> = {
  high:   "bg-red-500/15 text-red-300 border-red-500/20",
  medium: "bg-orange-500/15 text-orange-300 border-orange-500/20",
  low:    "bg-yellow-500/15 text-yellow-300 border-yellow-500/20",
};

const ENGINE_ORDER = [
  "URL Pattern Analysis",
  "Typosquatting Detector",
  "Domain Age (RDAP)",
  "Certificate Transparency (crt.sh)",
  "Google Safe Browsing",
  "VirusTotal",
];

const EXAMPLE_URLS = ["https://google.com", "https://github.com", "http://malware.testing.google.test/testing/malware/"];

export default function UrlCheckerPage() {
  const [input, setInput]     = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState<CheckResult | null>(null);
  const [error, setError]     = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleCheck(urlToCheck?: string) {
    const url = (urlToCheck ?? input).trim();
    if (!url) return;
    if (urlToCheck) setInput(urlToCheck);
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/url-check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "Check failed");
      setResult(data.data);
    } catch (e: any) {
      setError(e.message ?? "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const v = result ? VERDICT[result.severity] : null;

  // Sort engines to match ENGINE_ORDER
  const sortedEngines = result
    ? [...result.engines].sort((a, b) => ENGINE_ORDER.indexOf(a.engine) - ENGINE_ORDER.indexOf(b.engine))
    : [];

  const threatCount = sortedEngines.filter((e) => e.status === "threat").length;

  return (
    <div className="min-h-screen bg-[#0d0523] text-white">
      {/* Nav */}
      <header className="border-b border-white/6 px-6 py-4 flex items-center gap-4">
        <Link href="/" className="flex items-center gap-1.5 text-white/40 hover:text-white/70 text-sm transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-linear-to-br from-violet-500 to-purple-700 flex items-center justify-center">
            <Shield className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-violet-200 tracking-tight">SafeNet</span>
          <span className="text-white/20 mx-1">/</span>
          <span className="text-white/50 text-sm">URL Checker</span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-12 space-y-8">
        {/* Hero */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-semibold mb-2">
            <Shield className="w-3.5 h-3.5" />
            6 engines · 2 local · 4 remote
          </div>
          <h1 className="text-3xl font-bold">Check Any URL Instantly</h1>
          <p className="text-white/40 text-sm">
            Scans against pattern analysis, typosquatting detection, domain age, certificate transparency, Google Safe Browsing, and VirusTotal.
          </p>
        </div>

        {/* Input */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25 pointer-events-none" />
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCheck()}
                placeholder="https://example.com or paste any link…"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-violet-500/60 focus:bg-white/7 transition-all"
                disabled={loading}
              />
            </div>
            <button
              onClick={() => handleCheck()}
              disabled={loading || !input.trim()}
              className="px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors flex items-center gap-2 shrink-0"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
              {loading ? "Scanning…" : "Scan"}
            </button>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-white/25 text-xs">Try:</span>
            {EXAMPLE_URLS.map((u) => (
              <button
                key={u}
                onClick={() => handleCheck(u)}
                disabled={loading}
                className="text-xs text-violet-400/70 hover:text-violet-300 underline underline-offset-2 decoration-dashed transition-colors disabled:opacity-40"
              >
                {u.replace(/^https?:\/\//, "").slice(0, 45)}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white/3 border border-white/8 rounded-2xl p-8 flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-full border-2 border-violet-500/20 flex items-center justify-center">
                <Shield className="w-6 h-6 text-violet-400" />
              </div>
              <Loader2 className="absolute -top-1 -right-1 w-5 h-5 text-violet-400 animate-spin" />
            </div>
            <div className="text-center">
              <p className="text-white/70 font-semibold text-sm">Running 6-engine scan…</p>
              <p className="text-white/30 text-xs mt-1">Remote engines may take up to 45 seconds. Local engines finish instantly.</p>
            </div>
            {/* Engine skeleton */}
            <div className="w-full space-y-2 mt-2">
              {ENGINE_ORDER.map((name, i) => (
                <div key={name} className="flex items-center gap-3 bg-white/3 border border-white/5 rounded-xl px-4 py-3">
                  <div className="w-2 h-2 rounded-full bg-white/10 animate-pulse shrink-0" style={{ animationDelay: `${i * 0.15}s` }} />
                  <span className="text-white/30 text-xs">{name}</span>
                  <Loader2 className="w-3 h-3 text-white/15 animate-spin ml-auto" style={{ animationDelay: `${i * 0.1}s` }} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-red-300 font-semibold text-sm">Scan failed</p>
              <p className="text-red-400/70 text-xs mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Result */}
        {result && !loading && v && (
          <div className={`border ${v.border} rounded-2xl overflow-hidden`}>

            {/* Verdict header */}
            <div className={`${v.bg} px-6 py-5`}>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${v.bg} border ${v.border} flex items-center justify-center shrink-0`}>
                  <v.Icon className={`w-6 h-6 ${v.text}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-lg font-bold ${v.text}`}>{v.label}</span>
                    <span className="text-white/25 text-xs">·</span>
                    <span className="text-white/50 text-sm truncate">{result.domain}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex-1 h-1.5 bg-white/8 rounded-full overflow-hidden max-w-32">
                      <div
                        className={`h-full ${v.bar} rounded-full transition-all duration-700`}
                        style={{ width: `${Math.min(result.score, 100)}%` }}
                      />
                    </div>
                    <span className="text-white/30 text-xs">risk score {result.score}/100</span>
                  </div>
                </div>
                <a
                  href={result.url.startsWith("http") ? result.url : `https://${result.url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg text-white/25 hover:text-white/60 hover:bg-white/5 transition-all shrink-0"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              {threatCount > 0 && (
                <p className="text-xs text-white/40 mt-3 pl-16">
                  {threatCount} of {sortedEngines.length} engines flagged this URL
                </p>
              )}
            </div>

            {/* Engine rows */}
            <div className="divide-y divide-white/5 bg-white/2">
              {/* Local engines header */}
              <div className="px-5 py-2 flex items-center gap-2">
                <Cpu className="w-3 h-3 text-white/20" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/20">Local Engines</span>
              </div>

              {sortedEngines.filter((e) => e.type === "local").map((engine) => (
                <EngineRow key={engine.engine} engine={engine} />
              ))}

              {/* Remote engines header */}
              <div className="px-5 py-2 flex items-center gap-2 border-t border-white/8">
                <Wifi className="w-3 h-3 text-white/20" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/20">Remote Engines</span>
              </div>

              {sortedEngines.filter((e) => e.type === "remote").map((engine) => (
                <EngineRow key={engine.engine} engine={engine} />
              ))}
            </div>

            {/* Footer */}
            <div className="bg-white/2 border-t border-white/6 px-6 py-3">
              <p className="text-white/20 text-xs">
                {result.isSafe
                  ? "No threats detected — always exercise caution with unfamiliar sites."
                  : "This URL was flagged. Do not enter credentials or download files from this site."}
              </p>
            </div>
          </div>
        )}

        {/* Info cards (empty state) */}
        {!result && !loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { Icon: Cpu,     title: "2 Local Engines",  desc: "URL pattern analysis and typosquatting detection run instantly, client-side." },
              { Icon: Wifi,    title: "4 Remote Engines", desc: "Domain age (RDAP), certificate transparency, Google Safe Browsing, and VirusTotal." },
              { Icon: Shield,  title: "No Login Required", desc: "Free to use. Paste any URL and get a full breakdown in seconds." },
            ].map(({ Icon, title, desc }) => (
              <div key={title} className="bg-white/3 border border-white/6 rounded-xl p-4">
                <Icon className="w-5 h-5 text-violet-400 mb-2" />
                <p className="text-white/70 text-xs font-semibold mb-1">{title}</p>
                <p className="text-white/30 text-xs leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function EngineRow({ engine }: { engine: EngineFinding }) {
  const isThreat      = engine.status === "threat";
  const isUnavailable = engine.status === "unavailable";

  return (
    <div className="px-5 py-3.5 flex items-start gap-4">
      {/* Status dot */}
      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
        isThreat      ? engine.severity === "high" ? "bg-red-500" : engine.severity === "medium" ? "bg-orange-500" : "bg-yellow-500"
        : isUnavailable ? "bg-white/15"
        : "bg-emerald-500"
      }`} />

      {/* Body */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white/80 leading-tight">{engine.engine}</p>
        {engine.description && (
          <p className={`text-xs mt-0.5 leading-relaxed ${isThreat ? "text-white/50" : "text-white/25"}`}>
            {engine.description}
          </p>
        )}
      </div>

      {/* Badge */}
      <div className="shrink-0 mt-0.5">
        {isThreat && engine.severity ? (
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${SEV_PILL[engine.severity]}`}>
            {engine.severity.toUpperCase()}
          </span>
        ) : isUnavailable ? (
          <span className="text-[10px] font-medium text-white/20">N/A</span>
        ) : (
          <CheckCircle className="w-4 h-4 text-emerald-500/60" />
        )}
      </div>
    </div>
  );
}
