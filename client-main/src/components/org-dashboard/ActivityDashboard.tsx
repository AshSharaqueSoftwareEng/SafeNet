"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  Activity, AlertTriangle, ShieldCheck, Eye, Menu,
  Loader2, RefreshCw, Filter, X, ChevronRight,
  Globe, Clock, User, TrendingUp, Shield, Zap,
  BarChart2, AlertCircle,
} from "lucide-react";
import api from "../../lib/api";

// ── Types ─────────────────────────────────────────────────────
interface ThreatEvent {
  id: string;
  email: string;
  studentName: string;
  domain: string;
  url: string | null;
  isThreat: boolean;
  score: number;
  threatType: string | null;
  severity: string | null;
  findings: any[] | null;
  createdAt: string;
}

interface FeedMeta {
  total: number; threats: number; safe: number; last24h: number;
}

interface StudentDetail {
  profile: {
    email: string; firstName: string | null; lastName: string | null;
    batchName: string | null; activatedAt: string | null; lastSeen: string | null;
  };
  stats: { totalScanned: number; threatCount: number; safeCount: number };
  topThreatTypes: { type: string; count: number }[];
  topDomains:     { domain: string; count: number }[];
  recentEvents:   ThreatEvent[];
}

interface Props {
  orgId: string;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
}

// ── Helpers ───────────────────────────────────────────────────
function timeAgo(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function threatColor(severity: string | null, isThreat: boolean) {
  if (!isThreat) return { dot: "bg-emerald-500", badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" };
  if (severity === "high")   return { dot: "bg-red-500",    badge: "bg-red-500/15    text-red-400    border-red-500/20" };
  if (severity === "medium") return { dot: "bg-amber-500",  badge: "bg-amber-500/15  text-amber-400  border-amber-500/20" };
  return                            { dot: "bg-orange-500", badge: "bg-orange-500/15 text-orange-400 border-orange-500/20" };
}

function threatIcon(type: string | null) {
  const map: Record<string, string> = {
    MALWARE: "🦠", PHISHING: "🎣", SOCIAL_ENGINEERING: "🎣",
    POTENTIALLY_HARMFUL_APPLICATION: "⚠️", UNWANTED_SOFTWARE: "📦",
    HTTP: "🔓", THREAT: "⚠️",
  };
  return map[type ?? ""] ?? "⚠️";
}

// ── Stat card ─────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: any; label: string; value: number | string; sub?: string; color: string;
}) {
  return (
    <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-2xl font-bold text-slate-900 dark:text-white">{value}</div>
      {sub && <div className="text-xs text-slate-400 dark:text-white/30 mt-1">{sub}</div>}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────
export default function ActivityDashboard({ orgId, sidebarOpen, setSidebarOpen }: Props) {
  const [events, setEvents]       = useState<ThreatEvent[]>([]);
  const [meta, setMeta]           = useState<FeedMeta | null>(null);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState<"all" | "threats" | "safe">("all");
  const [autoRefresh, setAutoRefresh] = useState(false);

  // Student detail drawer
  const [selected, setSelected]   = useState<string | null>(null); // email
  const [detail, setDetail]       = useState<StudentDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = useCallback(async () => {
    if (!orgId) return;
    setLoading(true);
    try {
      const threat = filter === "threats" ? "&threat=true" : "";
      const res = await api.get(`/activity/${orgId}/feed?limit=100${threat}`, { withCredentials: true });
      const all: ThreatEvent[] = res.data.data?.events ?? [];
      setEvents(filter === "safe" ? all.filter((e) => !e.isThreat) : all);
      setMeta(res.data.data?.meta ?? null);
    } catch { /* interceptor handles */ }
    finally { setLoading(false); }
  }, [orgId, filter]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
  }, [autoRefresh, load]);

  async function loadDetail(email: string) {
    setSelected(email);
    setDetail(null);
    setDetailLoading(true);
    try {
      const res = await api.get(`/activity/${orgId}/student/${encodeURIComponent(email)}`, { withCredentials: true });
      setDetail(res.data.data);
    } catch { /* ignore */ }
    finally { setDetailLoading(false); }
  }

  const safeRate = meta && meta.total > 0 ? Math.round((meta.safe / meta.total) * 100) : null;

  return (
    <main className="flex-1 overflow-auto bg-slate-50 dark:bg-[#0d0523]">
      {/* Mobile hamburger */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-30 bg-white dark:bg-white/10 text-slate-700 dark:text-white p-2 rounded-xl shadow border border-slate-200 dark:border-white/10 backdrop-blur-sm"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="p-4 sm:p-6 space-y-5 pt-16 lg:pt-6">

        {/* ── Header ── */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-violet-400" /> Threat Activity Feed
            </h1>
            <p className="text-slate-500 dark:text-white/40 text-sm mt-0.5">
              Real-time browsing activity from all students with activated extensions
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                autoRefresh
                  ? "bg-violet-600 border-violet-500 text-white"
                  : "bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-white/60"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              {autoRefresh ? "Live" : "Auto-refresh"}
            </button>
            <button
              onClick={load}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white/60 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
          </div>
        </div>

        {/* ── Stats row ── */}
        {meta && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={BarChart2}    label="Total Scans"    value={meta.total}   sub="all time"            color="bg-violet-500/15 text-violet-400" />
            <StatCard icon={AlertTriangle} label="Threats"       value={meta.threats} sub="detected"            color="bg-red-500/15    text-red-400" />
            <StatCard icon={ShieldCheck}  label="Safe Sites"     value={meta.safe}    sub="clean scans"         color="bg-emerald-500/15 text-emerald-400" />
            <StatCard icon={Clock}        label="Last 24h"       value={meta.last24h} sub="new threats"         color="bg-amber-500/15  text-amber-400" />
          </div>
        )}

        {/* Safety rate bar */}
        {safeRate !== null && (
          <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-slate-700 dark:text-white">Overall Safety Rate</span>
              <span className={`text-sm font-bold ${safeRate >= 80 ? "text-emerald-500" : safeRate >= 60 ? "text-amber-500" : "text-red-500"}`}>{safeRate}%</span>
            </div>
            <div className="h-2 bg-slate-100 dark:bg-white/8 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${safeRate >= 80 ? "bg-emerald-500" : safeRate >= 60 ? "bg-amber-500" : "bg-red-500"}`}
                style={{ width: `${safeRate}%` }}
              />
            </div>
          </div>
        )}

        {/* ── Filter tabs ── */}
        <div className="flex gap-1 bg-slate-100 dark:bg-white/5 p-1 rounded-xl w-fit">
          {(["all", "threats", "safe"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all capitalize ${
                filter === f
                  ? "bg-white dark:bg-white/10 text-violet-700 dark:text-violet-300 shadow-sm"
                  : "text-slate-500 dark:text-white/40 hover:text-slate-700 dark:hover:text-white/60"
              }`}
            >
              {f === "all" ? `All Events` : f === "threats" ? "⚠ Threats Only" : "✓ Safe Only"}
            </button>
          ))}
        </div>

        {/* ── Feed list ── */}
        <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="py-16 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-violet-400" /></div>
          ) : events.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <Activity className="w-10 h-10 mx-auto text-slate-300 dark:text-white/15" />
              <p className="text-slate-400 dark:text-white/30 text-sm">No activity yet.</p>
              <p className="text-slate-300 dark:text-white/20 text-xs">Events appear here once students activate their extension and browse.</p>
            </div>
          ) : (
            <div>
              {/* Table header */}
              <div className="grid grid-cols-[auto_1fr_1fr_120px_100px_80px] gap-4 px-4 py-3 border-b border-slate-100 dark:border-white/8 bg-slate-50 dark:bg-white/3">
                {["Status", "Domain", "Student", "Type", "Time", ""].map((h) => (
                  <span key={h} className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">{h}</span>
                ))}
              </div>
              <div className="divide-y divide-slate-100 dark:divide-white/5">
                {events.map((e) => {
                  const col = threatColor(e.severity, e.isThreat);
                  return (
                    <div
                      key={e.id}
                      onClick={() => loadDetail(e.email)}
                      className="grid grid-cols-[auto_1fr_1fr_120px_100px_80px] gap-4 px-4 py-3 items-center hover:bg-slate-50 dark:hover:bg-white/3 cursor-pointer transition-colors group"
                    >
                      {/* Status dot */}
                      <div className="flex items-center justify-center">
                        <span className={`w-2.5 h-2.5 rounded-full ${col.dot} ${e.isThreat ? "animate-pulse" : ""}`} />
                      </div>

                      {/* Domain */}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-slate-400 dark:text-white/30 shrink-0" />
                          <span className="text-sm font-medium text-slate-800 dark:text-white truncate">{e.domain}</span>
                        </div>
                        {e.isThreat && (
                          <div className="text-xs text-red-500 dark:text-red-400 mt-0.5 truncate">
                            Score: {Math.round(e.score ?? 0)}
                          </div>
                        )}
                      </div>

                      {/* Student */}
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-[10px] font-bold shrink-0">
                          {(e.studentName || e.email)[0].toUpperCase()}
                        </div>
                        <span className="text-sm text-slate-600 dark:text-white/70 truncate">{e.studentName || e.email}</span>
                      </div>

                      {/* Type badge */}
                      <div>
                        {e.isThreat && e.threatType ? (
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${col.badge}`}>
                            {threatIcon(e.threatType)} {e.threatType.replace(/_/g, " ")}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                            ✓ Clean
                          </span>
                        )}
                      </div>

                      {/* Time */}
                      <span className="text-xs text-slate-400 dark:text-white/30">{timeAgo(e.createdAt)}</span>

                      {/* Arrow */}
                      <div className="flex justify-end">
                        <ChevronRight className="w-4 h-4 text-slate-300 dark:text-white/20 group-hover:text-violet-400 transition-colors" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Student Detail Drawer ── */}
      {selected && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div className="flex-1 bg-black/50 backdrop-blur-sm" onClick={() => { setSelected(null); setDetail(null); }} />

          {/* Panel */}
          <div className="w-full max-w-lg bg-white dark:bg-[#0d0523] border-l border-slate-200 dark:border-white/10 overflow-y-auto flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/10 sticky top-0 bg-white dark:bg-[#0d0523] z-10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center font-bold text-sm">
                  {selected[0].toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {detail?.profile.firstName
                      ? `${detail.profile.firstName} ${detail.profile.lastName}`
                      : selected}
                  </div>
                  <div className="text-xs text-slate-400 dark:text-white/40">{selected}</div>
                </div>
              </div>
              <button onClick={() => { setSelected(null); setDetail(null); }} className="text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
              </div>
            ) : detail ? (
              <div className="p-6 space-y-6">

                {/* Profile info */}
                <div className="bg-slate-50 dark:bg-white/4 border border-slate-200 dark:border-white/8 rounded-2xl p-4 space-y-2">
                  {[
                    ["Batch",       detail.profile.batchName ?? "—"],
                    ["Activated",   detail.profile.activatedAt ? new Date(detail.profile.activatedAt).toLocaleDateString() : "—"],
                    ["Last Seen",   detail.profile.lastSeen   ? timeAgo(detail.profile.lastSeen)   : "—"],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between text-sm">
                      <span className="text-slate-400 dark:text-white/40">{label}</span>
                      <span className="font-semibold text-slate-700 dark:text-white">{value}</span>
                    </div>
                  ))}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Scanned",  value: detail.stats.totalScanned, color: "text-violet-400" },
                    { label: "Threats",  value: detail.stats.threatCount,  color: "text-red-400" },
                    { label: "Safe",     value: detail.stats.safeCount,    color: "text-emerald-400" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-slate-50 dark:bg-white/4 border border-slate-200 dark:border-white/8 rounded-xl p-3 text-center">
                      <div className={`text-xl font-bold ${color}`}>{value}</div>
                      <div className="text-[11px] text-slate-400 dark:text-white/30 mt-0.5">{label}</div>
                    </div>
                  ))}
                </div>

                {/* Safety bar */}
                {detail.stats.totalScanned > 0 && (() => {
                  const r = Math.round((detail.stats.safeCount / detail.stats.totalScanned) * 100);
                  return (
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-slate-500 dark:text-white/40 font-semibold">Safety Rate</span>
                        <span className={`font-bold ${r >= 80 ? "text-emerald-500" : r >= 60 ? "text-amber-500" : "text-red-500"}`}>{r}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 dark:bg-white/8 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${r >= 80 ? "bg-emerald-500" : r >= 60 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${r}%` }} />
                      </div>
                    </div>
                  );
                })()}

                {/* Top threat types */}
                {detail.topThreatTypes.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-white/40 mb-3">Top Threat Types</h3>
                    <div className="space-y-2">
                      {detail.topThreatTypes.map(({ type, count }) => (
                        <div key={type} className="flex items-center gap-3">
                          <span className="text-base w-5 text-center">{threatIcon(type)}</span>
                          <span className="flex-1 text-sm text-slate-700 dark:text-white/80">{type.replace(/_/g, " ")}</span>
                          <span className="text-xs font-bold text-red-400">{count}×</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Top risky domains */}
                {detail.topDomains.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-white/40 mb-3">Most Visited Risky Domains</h3>
                    <div className="space-y-2">
                      {detail.topDomains.map(({ domain, count }) => (
                        <div key={domain} className="flex items-center gap-3 bg-red-500/5 border border-red-500/10 rounded-xl px-3 py-2">
                          <Globe className="w-3.5 h-3.5 text-red-400 shrink-0" />
                          <span className="flex-1 text-sm text-slate-700 dark:text-white/80 font-mono truncate">{domain}</span>
                          <span className="text-xs font-bold text-red-400 shrink-0">{count}×</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent events */}
                {detail.recentEvents.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-white/40 mb-3">Recent Activity</h3>
                    <div className="space-y-2">
                      {detail.recentEvents.map((e) => {
                        const col = threatColor(e.severity, e.isThreat);
                        return (
                          <div key={e.id} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-xl">
                            <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${col.dot}`} />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-slate-800 dark:text-white truncate">{e.domain}</div>
                              {e.isThreat && e.threatType && (
                                <div className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${col.badge}`}>
                                  {threatIcon(e.threatType)} {e.threatType.replace(/_/g, " ")}
                                </div>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400 dark:text-white/30 shrink-0">{timeAgo(e.createdAt)}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400 dark:text-white/30 text-sm">
                Failed to load student data.
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
