"use client";
import React, { useState, useEffect } from "react";
import {
  Plus, Trash2, Edit, Loader2, CheckCircle,
  X, Lightbulb, Menu, ToggleLeft, ToggleRight, Search,
} from "lucide-react";
import { tipService, Tip } from "../../services/tipService";

interface TipsDashboardProps {
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
}

const CATEGORIES = [
  "General", "Passwords", "Authentication", "Phishing",
  "Updates", "Network", "Backups", "Device Security",
  "Privacy", "Web Safety",
] as const;

const CATEGORY_COLORS: Record<string, string> = {
  Passwords:        "bg-blue-500/15 text-blue-300 border border-blue-500/20",
  Authentication:   "bg-violet-500/15 text-violet-300 border border-violet-500/20",
  Phishing:         "bg-red-500/15 text-red-300 border border-red-500/20",
  Updates:          "bg-orange-500/15 text-orange-300 border border-orange-500/20",
  Network:          "bg-cyan-500/15 text-cyan-300 border border-cyan-500/20",
  Backups:          "bg-amber-500/15 text-amber-300 border border-amber-500/20",
  "Device Security":"bg-emerald-500/15 text-emerald-300 border border-emerald-500/20",
  Privacy:          "bg-pink-500/15 text-pink-300 border border-pink-500/20",
  "Web Safety":     "bg-indigo-500/15 text-indigo-300 border border-indigo-500/20",
  General:          "bg-white/8 text-white/45 border border-white/10",
};

const inputCls = "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500/50 text-white placeholder:text-white/30 text-sm transition-all";
const labelCls = "block text-xs font-semibold uppercase tracking-wide text-white/40 mb-2";

const blankForm = () => ({ message: "", category: "General", isActive: true });

export default function TipsDashboard({ setSidebarOpen }: TipsDashboardProps) {
  const [tips, setTips]               = useState<Tip[]>([]);
  const [filtered, setFiltered]       = useState<Tip[]>([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState<string | null>(null);
  const [search, setSearch]           = useState("");
  const [catFilter, setCatFilter]     = useState("All");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");

  const [showForm, setShowForm]       = useState(false);
  const [editingTip, setEditingTip]   = useState<Tip | null>(null);
  const [form, setForm]               = useState(blankForm());
  const [submitting, setSubmitting]   = useState(false);
  const [formError, setFormError]     = useState<string | null>(null);
  const [successMsg, setSuccessMsg]   = useState<string | null>(null);

  const [deleteId, setDeleteId]       = useState<string | null>(null);
  const [deleting, setDeleting]       = useState(false);

  const fetchTips = async () => {
    try {
      setLoading(true); setError(null);
      const res = await tipService.getAll();
      if (res.success) setTips(res.data);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTips(); }, []);

  useEffect(() => {
    let result = [...tips];
    if (search.trim())        result = result.filter(t => t.message.toLowerCase().includes(search.toLowerCase()));
    if (catFilter !== "All")  result = result.filter(t => t.category === catFilter);
    if (activeFilter === "active")   result = result.filter(t => t.isActive);
    if (activeFilter === "inactive") result = result.filter(t => !t.isActive);
    setFiltered(result);
  }, [tips, search, catFilter, activeFilter]);

  const openCreate = () => { setEditingTip(null); setForm(blankForm()); setFormError(null); setShowForm(true); };
  const openEdit   = (tip: Tip) => { setEditingTip(tip); setForm({ message: tip.message, category: tip.category, isActive: tip.isActive }); setFormError(null); setShowForm(true); };
  const closeForm  = () => { setShowForm(false); setEditingTip(null); setForm(blankForm()); setFormError(null); };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    if (!form.message.trim()) { setFormError("Message is required."); return; }
    setSubmitting(true);
    try {
      if (editingTip) {
        const res = await tipService.update(editingTip.id, form);
        if (res.success) { setTips(prev => prev.map(t => t.id === editingTip.id ? res.data : t)); flash("Tip updated successfully!"); }
      } else {
        const res = await tipService.create(form);
        if (res.success) { setTips(prev => [res.data, ...prev]); flash("Tip created successfully!"); }
      }
      closeForm();
    } catch (e: any) { setFormError(e.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await tipService.delete(deleteId);
      setTips(prev => prev.filter(t => t.id !== deleteId));
      flash("Tip deleted.");
    } catch (e: any) { setError(e.message); }
    finally { setDeleting(false); setDeleteId(null); }
  };

  const handleToggleActive = async (tip: Tip) => {
    try {
      const res = await tipService.update(tip.id, { isActive: !tip.isActive });
      if (res.success) setTips(prev => prev.map(t => t.id === tip.id ? res.data : t));
    } catch (e: any) { setError(e.message); }
  };

  const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(null), 3000); };

  const activeCount   = tips.filter(t => t.isActive).length;
  const inactiveCount = tips.filter(t => !t.isActive).length;

  return (
    <main className="flex-1 overflow-auto bg-[#0d0523]">
      <button
        onClick={() => setSidebarOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-30 bg-white/10 text-white p-2 rounded-lg backdrop-blur-sm border border-white/10"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Delete confirmation modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0d0523] border border-white/10 rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center">
            <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-400" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">Delete this tip?</h3>
            <p className="text-white/40 text-sm mb-6 leading-relaxed">
              This action cannot be undone. The tip will be permanently removed from the extension.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 rounded-xl font-semibold transition-all text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 px-4 py-2.5 bg-red-500/20 border border-red-500/25 text-red-300 hover:bg-red-500/30 rounded-xl font-semibold transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0d0523] border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-5 border-b border-white/6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-violet-500/15 border border-violet-500/20 rounded-xl flex items-center justify-center">
                  <Lightbulb className="w-4 h-4 text-violet-300" />
                </div>
                <h2 className="text-base font-bold text-white">
                  {editingTip ? "Edit Tip" : "Create New Tip"}
                </h2>
              </div>
              <button
                onClick={closeForm}
                className="p-2 text-white/30 hover:text-white hover:bg-white/10 rounded-lg transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              {formError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                  {formError}
                </div>
              )}

              <div>
                <label className={labelCls}>
                  Tip Message *
                  <span className="text-white/20 font-normal ml-2 normal-case tracking-normal">shown in the extension notification</span>
                </label>
                <textarea
                  rows={3}
                  value={form.message}
                  onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                  placeholder="e.g., Use strong, unique passwords for every site — at least 16 characters with symbols."
                  className={inputCls + " resize-none"}
                />
                <p className="text-xs text-white/25 mt-1 text-right">{form.message.length} chars</p>
              </div>

              <div>
                <label className={labelCls}>Category *</label>
                <select
                  value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  className={inputCls}
                  style={{ colorScheme: "dark" }}
                >
                  {CATEGORIES.map(c => (
                    <option key={c} className="bg-[#0d0523]">{c}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between p-4 bg-white/3 border border-white/8 rounded-xl">
                <div>
                  <p className="text-sm font-semibold text-white">Active</p>
                  <p className="text-xs text-white/35 mt-0.5">Only active tips are sent to the extension</p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))}
                  className="shrink-0"
                >
                  {form.isActive
                    ? <ToggleRight className="w-9 h-9 text-violet-400" />
                    : <ToggleLeft  className="w-9 h-9 text-white/25" />}
                </button>
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={closeForm}
                  className="flex-1 px-4 py-3 bg-white/5 border border-white/8 text-white/50 hover:text-white hover:bg-white/10 rounded-xl font-semibold transition-all text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-3 bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-violet-900/40 flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingTip ? "Save Changes" : "Create Tip"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">Security Tips</h1>
            <p className="text-sm text-white/40">Manage tips delivered to users via the browser extension</p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-violet-900/40 text-sm whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> New Tip
          </button>
        </div>

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-2 text-emerald-400 text-sm">
            <CheckCircle className="w-4 h-4 shrink-0" /> {successMsg}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total Tips", value: tips.length,    color: "text-violet-300"  },
            { label: "Active",     value: activeCount,    color: "text-emerald-300" },
            { label: "Inactive",   value: inactiveCount,  color: "text-white/40"    },
          ].map(s => (
            <div key={s.label} className="bg-white/5 border border-white/8 rounded-2xl p-4 sm:p-5">
              <p className={`text-2xl sm:text-3xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-[10px] text-white/30 font-semibold mt-1 uppercase tracking-wide">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 w-4 h-4" />
            <input
              type="text" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search tips…"
              className="w-full pl-9 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 text-white placeholder:text-white/30 text-sm transition-all"
            />
          </div>

          <select
            value={catFilter}
            onChange={e => setCatFilter(e.target.value)}
            className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 text-white/70 text-sm transition-all"
            style={{ colorScheme: "dark" }}
          >
            <option value="All" className="bg-[#0d0523]">All Categories</option>
            {CATEGORIES.map(c => <option key={c} className="bg-[#0d0523]">{c}</option>)}
          </select>

          <div className="flex rounded-xl border border-white/10 overflow-hidden">
            {(["all", "active", "inactive"] as const).map(f => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-4 py-2.5 text-xs font-semibold capitalize transition-all ${
                  activeFilter === f
                    ? "bg-violet-600 text-white"
                    : "text-white/40 hover:text-white/70 hover:bg-white/5"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Tips list */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white/5 border border-white/8 rounded-2xl p-5 animate-pulse">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-white/8 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="flex gap-2">
                      <div className="h-5 w-20 bg-white/8 rounded-full" />
                      <div className="h-5 w-14 bg-white/8 rounded-full" />
                    </div>
                    <div className="h-4 w-full bg-white/8 rounded" />
                    <div className="h-4 w-3/4 bg-white/8 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white/3 border border-white/7 rounded-2xl">
            <div className="w-14 h-14 bg-white/5 border border-white/8 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lightbulb className="w-7 h-7 text-violet-400/50" />
            </div>
            <p className="text-white/50 font-semibold text-sm mb-1">No tips found</p>
            <p className="text-white/25 text-xs mb-4">
              {tips.length === 0 ? "Create your first tip to get started." : "Try adjusting your filters."}
            </p>
            {tips.length === 0 && (
              <button
                onClick={openCreate}
                className="px-6 py-2.5 bg-linear-to-r from-violet-600 to-fuchsia-600 text-white rounded-xl font-semibold text-sm"
              >
                Create First Tip
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(tip => (
              <div
                key={tip.id}
                className={`bg-white/5 border rounded-2xl p-5 transition-all duration-200 ${
                  tip.isActive
                    ? "border-white/8 hover:border-white/15"
                    : "border-white/5 opacity-55"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    tip.isActive
                      ? "bg-violet-500/15 border border-violet-500/20"
                      : "bg-white/5 border border-white/8"
                  }`}>
                    <Lightbulb className={`w-5 h-5 ${tip.isActive ? "text-violet-400" : "text-white/25"}`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${CATEGORY_COLORS[tip.category] ?? CATEGORY_COLORS.General}`}>
                        {tip.category}
                      </span>
                      <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                        tip.isActive
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-white/5 text-white/30 border-white/8"
                      }`}>
                        {tip.isActive ? "Active" : "Inactive"}
                      </span>
                      {tip.createdAt && (
                        <span className="text-[11px] text-white/25">
                          {new Date(tip.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </span>
                      )}
                    </div>
                    <p className="text-white/65 text-sm leading-relaxed">{tip.message}</p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleToggleActive(tip)}
                      title={tip.isActive ? "Deactivate" : "Activate"}
                      className="p-2 rounded-lg transition-all hover:bg-white/8"
                    >
                      {tip.isActive
                        ? <ToggleRight className="w-5 h-5 text-violet-400" />
                        : <ToggleLeft  className="w-5 h-5 text-white/25" />}
                    </button>
                    <button
                      onClick={() => openEdit(tip)}
                      className="p-2 text-white/30 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteId(tip.id)}
                      className="p-2 text-white/25 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
