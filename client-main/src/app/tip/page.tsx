"use client";
import React, { useState, useEffect } from "react";
import {
  Plus, Trash2, Edit, Loader2, CheckCircle,
  X, Lightbulb, Menu, ToggleLeft, ToggleRight, Search,
} from "lucide-react";
import { tipService, Tip } from "../../services/tipService";

const CATEGORIES = [
  "General", "Passwords", "Authentication", "Phishing",
  "Updates", "Network", "Backups", "Device Security",
  "Privacy", "Web Safety",
] as const;

const CATEGORY_COLORS: Record<string, string> = {
  Passwords:        "bg-blue-100 text-blue-800",
  Authentication:   "bg-purple-100 text-purple-800",
  Phishing:         "bg-red-100 text-red-800",
  Updates:          "bg-orange-100 text-orange-800",
  Network:          "bg-cyan-100 text-cyan-800",
  Backups:          "bg-yellow-100 text-yellow-800",
  "Device Security":"bg-green-100 text-green-800",
  Privacy:          "bg-pink-100 text-pink-800",
  "Web Safety":     "bg-indigo-100 text-indigo-800",
  General:          "bg-gray-100 text-gray-700",
};

const blankForm = () => ({ message: "", category: "General", isActive: true });

export default function TipsDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tips, setTips]               = useState<Tip[]>([]);
  const [filtered, setFiltered]       = useState<Tip[]>([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState<string | null>(null);
  const [search, setSearch]           = useState("");
  const [catFilter, setCatFilter]     = useState("All");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");

  // Form state
  const [showForm, setShowForm]       = useState(false);
  const [editingTip, setEditingTip]   = useState<Tip | null>(null);
  const [form, setForm]               = useState(blankForm());
  const [submitting, setSubmitting]   = useState(false);
  const [formError, setFormError]     = useState<string | null>(null);
  const [successMsg, setSuccessMsg]   = useState<string | null>(null);

  // Delete confirm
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

  // Client-side filter + search
  useEffect(() => {
    let result = [...tips];
    if (search.trim())        result = result.filter(t => t.message.toLowerCase().includes(search.toLowerCase()));
    if (catFilter !== "All")  result = result.filter(t => t.category === catFilter);
    if (activeFilter === "active")   result = result.filter(t => t.isActive);
    if (activeFilter === "inactive") result = result.filter(t => !t.isActive);
    setFiltered(result);
  }, [tips, search, catFilter, activeFilter]);

  const openCreate = () => {
    setEditingTip(null);
    setForm(blankForm());
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (tip: Tip) => {
    setEditingTip(tip);
    setForm({ message: tip.message, category: tip.category, isActive: tip.isActive });
    setFormError(null);
    setShowForm(true);
  };

  const closeForm = () => { setShowForm(false); setEditingTip(null); setForm(blankForm()); setFormError(null); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!form.message.trim()) { setFormError("Message is required."); return; }
    setSubmitting(true);
    try {
      if (editingTip) {
        const res = await tipService.update(editingTip.id, form);
        if (res.success) {
          setTips(prev => prev.map(t => t.id === editingTip.id ? res.data : t));
          flash("Tip updated successfully!");
        }
      } else {
        const res = await tipService.create(form);
        if (res.success) {
          setTips(prev => [res.data, ...prev]);
          flash("Tip created successfully!");
        }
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

  const flash = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const activeCount   = tips.filter(t => t.isActive).length;
  const inactiveCount = tips.filter(t => !t.isActive).length;

  return (
    <main className="flex-1 overflow-auto" style={{ fontFamily: "Poppins, sans-serif" }}>
      <button onClick={() => setSidebarOpen(true)} className="lg:hidden fixed top-4 left-4 z-30 bg-[#1a093b] text-white p-2 rounded-lg shadow-lg">
        <Menu className="w-6 h-6" />
      </button>

      {/* ── Delete confirmation modal ── */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center">
            <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-7 h-7 text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete this tip?</h3>
            <p className="text-gray-500 text-sm mb-6">This action cannot be undone. The tip will be permanently removed from the extension.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all text-sm">
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleting} className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-60">
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Create / Edit form modal ── */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-xl flex items-center justify-center">
                  <Lightbulb className="w-5 h-5 text-[#1a093b]" />
                </div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingTip ? "Edit Tip" : "Create New Tip"}
                </h2>
              </div>
              <button onClick={closeForm} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
                  ⚠️ {formError}
                </div>
              )}

              {/* Message */}
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Tip Message *
                  <span className="font-normal text-gray-400 ml-2 text-xs">shown in the extension notification</span>
                </label>
                <textarea
                  rows={3}
                  value={form.message}
                  onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                  placeholder="e.g., Use strong, unique passwords for every site — at least 16 characters with symbols."
                  className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 font-medium resize-none text-sm"
                />
                <p className="text-xs text-gray-400 mt-1 text-right">{form.message.length} chars</p>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Category *</label>
                <select
                  value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 font-medium"
                >
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>

              {/* Active toggle */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="text-sm font-bold text-gray-900">Active</p>
                  <p className="text-xs text-gray-500 mt-0.5">Only active tips are sent to the extension</p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))}
                  className="flex-shrink-0"
                >
                  {form.isActive
                    ? <ToggleRight className="w-9 h-9 text-green-500" />
                    : <ToggleLeft  className="w-9 h-9 text-gray-400" />}
                </button>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={closeForm} className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="flex-1 px-4 py-3 bg-gradient-to-r from-[#1a093b] to-indigo-600 text-white rounded-xl font-bold hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg flex items-center justify-center gap-2 text-sm disabled:opacity-60">
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingTip ? "Save Changes" : "Create Tip"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 lg:mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-1">
              Security Tips
            </h1>
            <p className="text-sm text-gray-500 font-medium">
              Manage tips delivered to users via the CyberGuard extension
            </p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-gradient-to-r from-[#1a093b] to-indigo-600 text-white px-5 py-3 rounded-xl font-bold hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg text-sm whitespace-nowrap"
          >
            <Plus className="w-5 h-5" /> New Tip
          </button>
        </div>

        {/* ── Success toast ── */}
        {successMsg && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2 text-green-700 text-sm font-medium">
            <CheckCircle size={16} /> {successMsg}
          </div>
        )}

        {/* ── Error ── */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
            ⚠️ {error}
          </div>
        )}

        {/* ── Stat cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total Tips",    value: tips.length,    color: "text-[#1a093b]",  bg: "bg-purple-50",  border: "border-purple-100" },
            { label: "Active",        value: activeCount,    color: "text-green-700",  bg: "bg-green-50",   border: "border-green-100"  },
            { label: "Inactive",      value: inactiveCount,  color: "text-gray-500",   bg: "bg-gray-50",    border: "border-gray-100"   },
          ].map(s => (
            <div key={s.label} className={`${s.bg} border ${s.border} rounded-2xl p-4 sm:p-5`}>
              <p className={`text-2xl sm:text-3xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 font-semibold mt-1 uppercase tracking-wide">{s.label}</p>
            </div>
          ))}
        </div>

        {/* ── Filters ── */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-3.5 text-gray-400" size={16} />
            <input
              type="text" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search tips…"
              className="w-full pl-9 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm text-gray-900 font-medium"
            />
          </div>

          {/* Category filter */}
          <select
            value={catFilter}
            onChange={e => setCatFilter(e.target.value)}
            className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm text-gray-900 font-medium"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>

          {/* Active filter */}
          <div className="flex rounded-xl border-2 border-gray-200 overflow-hidden">
            {(["all", "active", "inactive"] as const).map(f => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-4 py-2.5 text-xs font-bold capitalize transition-all ${
                  activeFilter === f
                    ? "bg-[#1a093b] text-white"
                    : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* ── Tips list ── */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
            <span className="ml-3 text-gray-600 font-medium">Loading tips…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lightbulb className="w-8 h-8 text-purple-400" />
            </div>
            <p className="text-gray-600 font-bold text-lg mb-1">No tips found</p>
            <p className="text-gray-400 text-sm mb-4">
              {tips.length === 0 ? "Create your first tip to get started." : "Try adjusting your filters."}
            </p>
            {tips.length === 0 && (
              <button onClick={openCreate} className="px-6 py-3 bg-gradient-to-r from-[#1a093b] to-indigo-600 text-white rounded-xl font-bold text-sm">
                Create First Tip
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(tip => (
              <div
                key={tip.id}
                className={`bg-white rounded-2xl border-2 transition-all p-5 ${
                  tip.isActive ? "border-gray-100 hover:border-purple-200" : "border-gray-100 opacity-60"
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    tip.isActive ? "bg-yellow-100" : "bg-gray-100"
                  }`}>
                    <Lightbulb className={`w-5 h-5 ${tip.isActive ? "text-yellow-600" : "text-gray-400"}`} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      {/* Category */}
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${CATEGORY_COLORS[tip.category] ?? CATEGORY_COLORS.General}`}>
                        {tip.category}
                      </span>
                      {/* Active badge */}
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        tip.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                      }`}>
                        {tip.isActive ? "Active" : "Inactive"}
                      </span>
                      {/* Date */}
                      {tip.createdAt && (
                        <span className="text-xs text-gray-400 font-medium">
                          {new Date(tip.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-800 text-sm sm:text-base font-medium leading-relaxed">
                      {tip.message}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {/* Toggle active */}
                    <button
                      onClick={() => handleToggleActive(tip)}
                      title={tip.isActive ? "Deactivate" : "Activate"}
                      className="p-2 rounded-lg transition-all hover:bg-gray-100"
                    >
                      {tip.isActive
                        ? <ToggleRight className="w-5 h-5 text-green-500" />
                        : <ToggleLeft  className="w-5 h-5 text-gray-400" />}
                    </button>
                    {/* Edit */}
                    <button
                      onClick={() => openEdit(tip)}
                      className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                      title="Edit"
                    >
                      <Edit size={16} />
                    </button>
                    {/* Delete */}
                    <button
                      onClick={() => setDeleteId(tip.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      title="Delete"
                    >
                      <Trash2 size={16} />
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