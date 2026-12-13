"use client";
import React, { useState, useEffect } from "react";
import { FileText, Download, Loader2, ChevronDown, FileSpreadsheet, Menu } from "lucide-react";

interface Props {
  orgId: string;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
}
interface Batch { id: string; name: string; }

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export default function ReportsDashboard({ orgId, sidebarOpen, setSidebarOpen }: Props) {
  const [batches, setBatches]           = useState<Batch[]>([]);
  const [batchFilter, setBatchFilter]   = useState("all");
  const [downloading, setDownloading]   = useState<"pdf" | "csv" | null>(null);

  useEffect(() => {
    if (!orgId) return;
    fetch(`${API_BASE}/api/batches/org/${orgId}`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setBatches(d.data ?? []))
      .catch(() => {});
  }, [orgId]);

  async function download(format: "pdf" | "csv") {
    setDownloading(format);
    const qs  = batchFilter !== "all" ? `?batchId=${batchFilter}` : "";
    const url = `${API_BASE}/api/reports/org/${orgId}/${format}${qs}`;
    try {
      const res  = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed");
      const blob = await res.blob();
      const link = document.createElement("a");
      link.href     = URL.createObjectURL(blob);
      link.download = `safenet-report-${orgId.slice(0, 8)}-${Date.now()}.${format}`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch {
      alert("Could not generate report. Ensure there is student data first.");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <main className="flex-1 overflow-auto bg-slate-50 dark:bg-[#0d0523]">
      {/* Mobile hamburger */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-30 bg-white dark:bg-white/10 text-slate-700 dark:text-white p-2 rounded-xl shadow border border-slate-200 dark:border-white/10 backdrop-blur-sm"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="p-4 sm:p-6 space-y-6 pt-16 lg:pt-6">
        {/* Header */}
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Reports</h1>
          <p className="text-slate-500 dark:text-white/40 text-sm mt-0.5">
            Download analytics reports for your organization or a specific batch
          </p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-6 space-y-5 max-w-lg">
          {/* Scope filter */}
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider mb-2 block">
              Scope
            </label>
            <div className="relative">
              <select
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
                className="w-full appearance-none bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl pl-4 pr-9 py-2.5 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-violet-500"
              >
                <option value="all">All students (whole organization)</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-white/40 pointer-events-none" />
            </div>
          </div>

          {/* Download buttons */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider">Format</p>

            <button
              onClick={() => download("pdf")}
              disabled={downloading !== null}
              className="w-full flex items-center gap-3 px-5 py-4 bg-slate-50 dark:bg-white/4 hover:bg-slate-100 dark:hover:bg-white/7 border border-slate-200 dark:border-white/8 hover:border-violet-300 dark:hover:border-violet-500/40 rounded-xl transition-all group disabled:opacity-50"
            >
              <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-500/15 border border-red-100 dark:border-red-500/20 flex items-center justify-center shrink-0">
                {downloading === "pdf"
                  ? <Loader2 className="w-5 h-5 text-red-500 dark:text-red-300 animate-spin" />
                  : <FileText className="w-5 h-5 text-red-500 dark:text-red-300" />
                }
              </div>
              <div className="text-left flex-1">
                <p className="text-sm font-semibold text-slate-800 dark:text-white">PDF Report</p>
                <p className="text-xs text-slate-400 dark:text-white/35">Printable summary with student breakdown table</p>
              </div>
              <Download className="w-4 h-4 text-slate-300 dark:text-white/25 group-hover:text-violet-500 transition-colors shrink-0" />
            </button>

            <button
              onClick={() => download("csv")}
              disabled={downloading !== null}
              className="w-full flex items-center gap-3 px-5 py-4 bg-slate-50 dark:bg-white/4 hover:bg-slate-100 dark:hover:bg-white/7 border border-slate-200 dark:border-white/8 hover:border-violet-300 dark:hover:border-violet-500/40 rounded-xl transition-all group disabled:opacity-50"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-100 dark:border-emerald-500/20 flex items-center justify-center shrink-0">
                {downloading === "csv"
                  ? <Loader2 className="w-5 h-5 text-emerald-600 dark:text-emerald-300 animate-spin" />
                  : <FileSpreadsheet className="w-5 h-5 text-emerald-600 dark:text-emerald-300" />
                }
              </div>
              <div className="text-left flex-1">
                <p className="text-sm font-semibold text-slate-800 dark:text-white">CSV / Excel Report</p>
                <p className="text-xs text-slate-400 dark:text-white/35">Raw data export — open in Excel or Google Sheets</p>
              </div>
              <Download className="w-4 h-4 text-slate-300 dark:text-white/25 group-hover:text-violet-500 transition-colors shrink-0" />
            </button>
          </div>
        </div>

        {/* What's included */}
        <div className="max-w-lg">
          <p className="text-xs font-semibold text-slate-400 dark:text-white/30 uppercase tracking-wider mb-3">What's included</p>
          <ul className="space-y-2 text-sm text-slate-500 dark:text-white/50">
            {[
              "Student name, email, batch",
              "Blog read percentage (based on ≥30s read sessions)",
              "Quiz completion percentage and average score",
              "CyberGuard Pro extension status",
              "Total sites scanned and threats blocked",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
