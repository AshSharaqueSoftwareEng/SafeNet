"use client";
import React, { useState, useEffect } from "react";
import {
  BookOpen, Brain, Shield, ChevronDown, Loader2,
  TrendingUp, Users, Menu, X,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadialBarChart, RadialBar, Cell,
} from "recharts";
import api from "../../lib/api";

interface StudentMetric {
  studentId: number;
  firstName: string;
  lastName: string;
  email: string;
  batchId: string | null;
  blogReadPct: number;
  quizCompletionPct: number;
  avgQuizScore: number;
  extensionInstalled: boolean;
  extensionTotalScans: number;
  extensionUnsafeScans: number;
}
interface BatchSummary {
  batchId: string;
  batchName: string;
  studentCount: number;
  avgBlogReadPct: number;
  avgQuizCompletionPct: number;
  avgQuizScore: number;
}
interface Kpis {
  totalStudents: number;
  avgBlogReadPct: number;
  avgQuizCompletionPct: number;
  avgQuizScore: number;
  extensionAdoptionPct: number;
}

interface Props {
  orgId: string;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
}

const RING_COLORS = ["#7c3aed", "#a855f7", "#ec4899", "#14b8a6"];

function KpiCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: string; sub?: string; icon: React.ElementType; color: string;
}) {
  return (
    <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-5">
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
      </div>
      <p className="text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
      {sub && <p className="text-xs text-slate-400 dark:text-white/30 mt-1">{sub}</p>}
    </div>
  );
}

const tooltipStyle = {
  contentStyle: {
    background: "var(--tooltip-bg, #12073a)",
    border: "1px solid rgba(124,58,237,0.3)",
    borderRadius: 12,
    color: "var(--tooltip-color, #fff)",
    fontSize: 12,
  },
};

export default function AnalyticsDashboard({ orgId, sidebarOpen, setSidebarOpen }: Props) {
  const [kpis, setKpis]                   = useState<Kpis | null>(null);
  const [batchSummaries, setBatchSummaries] = useState<BatchSummary[]>([]);
  const [students, setStudents]           = useState<StudentMetric[]>([]);
  const [activeBatch, setActiveBatch]     = useState("all");
  const [batchOptions, setBatchOptions]   = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading]             = useState(false);
  const [drillStudent, setDrillStudent]   = useState<StudentMetric | null>(null);

  useEffect(() => { if (orgId) fetchAnalytics(); }, [orgId, activeBatch]);

  async function fetchAnalytics() {
    setLoading(true);
    try {
      const params = activeBatch !== "all" ? `?batchId=${activeBatch}` : "";
      const res = await api.get(`/analytics/org/${orgId}${params}`, { withCredentials: true });
      const { kpis: k, batches: b, students: s } = res.data.data;
      setKpis(k);
      setBatchSummaries(b ?? []);
      setStudents(s ?? []);
      if (b?.length) setBatchOptions(b.map((x: BatchSummary) => ({ id: x.batchId, name: x.batchName })));
    } catch { /* handled by interceptor */ }
    finally { setLoading(false); }
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-[#0d0523]">
        <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
      </div>
    );
  }

  const topBlogReaders = [...students].sort((a, b) => b.blogReadPct - a.blogReadPct).slice(0, 8);
  const batchBarData   = batchSummaries.map((b) => ({
    name:         b.batchName.length > 10 ? b.batchName.slice(0, 10) + "…" : b.batchName,
    "Blog Read %": b.avgBlogReadPct,
    "Quiz %":      b.avgQuizCompletionPct,
    "Avg Score":   b.avgQuizScore,
  }));
  const ringData = [
    { name: "Blog Read",       value: kpis?.avgBlogReadPct        ?? 0, fill: RING_COLORS[0] },
    { name: "Quiz Completion", value: kpis?.avgQuizCompletionPct  ?? 0, fill: RING_COLORS[1] },
    { name: "Extension",       value: kpis?.extensionAdoptionPct  ?? 0, fill: RING_COLORS[2] },
  ];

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
        {/* ── Header + batch filter ── */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Analytics</h1>
            <p className="text-slate-500 dark:text-white/40 text-sm mt-0.5">Track learning engagement across your organization</p>
          </div>
          <div className="relative">
            <select
              value={activeBatch}
              onChange={(e) => setActiveBatch(e.target.value)}
              className="appearance-none bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl pl-4 pr-9 py-2.5 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-violet-500 cursor-pointer"
            >
              <option value="all">All Batches</option>
              {batchOptions.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-white/40 pointer-events-none" />
          </div>
        </div>

        {/* ── KPI cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <KpiCard label="Total Students"  value={String(kpis?.totalStudents         ?? 0)} sub="enrolled"         icon={Users}      color="bg-violet-600" />
          <KpiCard label="Avg Blog Read"   value={`${kpis?.avgBlogReadPct            ?? 0}%`} sub="of org blogs"   icon={BookOpen}   color="bg-fuchsia-600" />
          <KpiCard label="Quiz Completion" value={`${kpis?.avgQuizCompletionPct      ?? 0}%`} sub="of quizzes done" icon={Brain}     color="bg-pink-600" />
          <KpiCard label="Avg Quiz Score"  value={String(kpis?.avgQuizScore          ?? 0)} sub="out of 100"       icon={TrendingUp} color="bg-indigo-600" />
          <KpiCard label="Extension Adopt" value={`${kpis?.extensionAdoptionPct      ?? 0}%`} sub="using CyberGuard" icon={Shield}  color="bg-teal-600" />
        </div>

        {/* ── Charts — stack on mobile, 3-col on lg ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Radial overview */}
          <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-5">
            <p className="text-sm font-semibold text-slate-800 dark:text-white mb-4">Org Overview</p>
            <ResponsiveContainer width="100%" height={180}>
              <RadialBarChart innerRadius={30} outerRadius={80} data={ringData} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={4} background={{ fill: "rgba(0,0,0,0.05)" }}>
                  {ringData.map((_, i) => <Cell key={i} fill={ringData[i].fill} />)}
                </RadialBar>
                <Tooltip {...tooltipStyle} formatter={(v) => [`${v}%`, ""]} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-1.5 mt-2">
              {ringData.map((d, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.fill }} />
                  <span className="text-slate-500 dark:text-white/50 flex-1">{d.name}</span>
                  <span className="text-slate-800 dark:text-white font-semibold">{d.value}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top blog readers */}
          <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-5">
            <p className="text-sm font-semibold text-slate-800 dark:text-white mb-4">Blog Read % — Top Students</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={topBlogReaders.map((s) => ({ name: s.firstName, value: s.blogReadPct }))}
                layout="vertical"
                margin={{ left: 0, right: 8 }}
              >
                <XAxis type="number" domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} width={56} />
                <Tooltip {...tooltipStyle} formatter={(v) => [`${v}%`, "Blog Read"]} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} fill="#7c3aed" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Batch comparison */}
          {batchBarData.length > 0 ? (
            <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-5">
              <p className="text-sm font-semibold text-slate-800 dark:text-white mb-4">Batch Comparison</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={batchBarData} margin={{ left: 0, right: 4 }}>
                  <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip {...tooltipStyle} />
                  <Bar dataKey="Blog Read %" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Quiz %"      fill="#a855f7" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Avg Score"   fill="#14b8a6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-5 flex items-center justify-center text-slate-400 dark:text-white/20 text-sm text-center">
              Create batches to see batch comparison
            </div>
          )}
        </div>

        {/* ── Per-student table (horizontally scrollable on mobile) ── */}
        <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-white/8">
            <p className="text-sm font-semibold text-slate-800 dark:text-white">Student Detail</p>
            <p className="text-xs text-slate-400 dark:text-white/30 mt-0.5">Tap a row to drill down</p>
          </div>
          {students.length === 0 ? (
            <div className="py-12 text-center text-slate-400 dark:text-white/30 text-sm">No student data yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-160">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-white/8 bg-slate-50 dark:bg-white/2">
                    {["Student", "Blog Read %", "Quiz Done %", "Avg Score", "Extension", "Threats"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr
                      key={s.studentId}
                      onClick={() => setDrillStudent(s)}
                      className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/4 transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3">
                        <p className="text-slate-800 dark:text-white font-medium">{s.firstName} {s.lastName}</p>
                        <p className="text-slate-400 dark:text-white/35 text-xs">{s.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-violet-500 rounded-full" style={{ width: `${s.blogReadPct}%` }} />
                          </div>
                          <span className="text-slate-500 dark:text-white/60 text-xs">{s.blogReadPct}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-fuchsia-500 rounded-full" style={{ width: `${s.quizCompletionPct}%` }} />
                          </div>
                          <span className="text-slate-500 dark:text-white/60 text-xs">{s.quizCompletionPct}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-white/70">{s.avgQuizScore}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          s.extensionInstalled
                            ? "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-white/30"
                        }`}>
                          {s.extensionInstalled ? "Active" : "Not installed"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-white/50">{s.extensionUnsafeScans}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ── Student drill-down modal ── */}
      {drillStudent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#12073a] border border-slate-200 dark:border-white/10 rounded-2xl p-6 w-full max-w-sm space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{drillStudent.firstName} {drillStudent.lastName}</h2>
                <p className="text-xs text-slate-400 dark:text-white/40">{drillStudent.email}</p>
              </div>
              <button onClick={() => setDrillStudent(null)} className="text-slate-400 dark:text-white/40 hover:text-slate-700 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              {[
                { label: "Blog Read",       value: `${drillStudent.blogReadPct}%`,        color: "bg-violet-500" },
                { label: "Quiz Completion", value: `${drillStudent.quizCompletionPct}%`,  color: "bg-fuchsia-500" },
                { label: "Avg Quiz Score",  value: `${drillStudent.avgQuizScore}%`,        color: "bg-pink-500" },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-xs text-slate-500 dark:text-white/50 mb-1">
                    <span>{m.label}</span>
                    <span className="text-slate-800 dark:text-white font-semibold">{m.value}</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-white/8 rounded-full overflow-hidden">
                    <div className={`h-full ${m.color} rounded-full`} style={{ width: m.value }} />
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t border-slate-100 dark:border-white/8 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-white/40">CyberGuard Extension</span>
                  <span className={drillStudent.extensionInstalled ? "text-emerald-600 dark:text-emerald-300" : "text-slate-400 dark:text-white/30"}>
                    {drillStudent.extensionInstalled ? "Installed" : "Not installed"}
                  </span>
                </div>
                {drillStudent.extensionInstalled && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-white/40">Total Scans</span>
                      <span className="text-slate-800 dark:text-white">{drillStudent.extensionTotalScans}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-white/40">Threats Blocked</span>
                      <span className="text-red-500 dark:text-red-300">{drillStudent.extensionUnsafeScans}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
