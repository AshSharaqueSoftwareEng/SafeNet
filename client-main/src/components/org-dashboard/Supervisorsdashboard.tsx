"use client";
import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  UserCheck,
  Plus,
  Trash2,
  Edit2,
  X,
  Check,
  Menu,
  Loader2,
  AlertCircle,
  Mail,
  MailCheck,
  Clock,
  Search,
  ChevronDown,
  Shield,
  Send,
  RotateCcw,
  CheckCircle2,
  Phone,
  Users,
  BookOpen,
} from "lucide-react";
import api from "../../lib/api";
import type {
  Supervisor,
  SupervisorBatchAssignment,
  CreateSupervisorPayload,
  UpdateSupervisorPayload,
} from "../../types/supervisor";

// ── re-use the same Batch shape your StudentsDashboard already knows ──────────
interface Batch {
  id: string;
  name: string;
  description?: string;
}

interface Props {
  orgId: string;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
}

const BASE_SUP = (orgId: string) => `/supervisors/org/${orgId}`;
const BASE_BATCH = (orgId: string) => `/batches/org/${orgId}`;

// ── Tiny reusable pill — identical to the one in StudentsDashboard ─────────────
function StatusPill({
  children,
  color,
}: {
  children: React.ReactNode;
  color: "green" | "amber" | "slate" | "violet" | "red";
}) {
  const map = {
    green:
      "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/20",
    amber:
      "bg-amber-100  dark:bg-amber-500/15  text-amber-700  dark:text-amber-300  border-amber-200  dark:border-amber-500/20",
    violet:
      "bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-500/20",
    slate:
      "bg-slate-100  dark:bg-white/5       text-slate-500  dark:text-white/40   border-slate-200  dark:border-white/10",
    red: "bg-red-100    dark:bg-red-500/15    text-red-700    dark:text-red-300    border-red-200    dark:border-red-500/20",
  };
  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${map[color]}`}
    >
      {children}
    </span>
  );
}

function statusColor(s: Supervisor["status"]): "green" | "amber" | "slate" {
  if (s === "active") return "green";
  if (s === "invited") return "amber";
  return "slate";
}

function statusLabel(s: Supervisor["status"]) {
  if (s === "active") return "Active";
  if (s === "invited") return "Invited";
  return "Inactive";
}

function getInitials(first: string, last: string) {
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

// ─────────────────────────────────────────────────────────────────────────────
export default function SupervisorsDashboard({
  orgId,
  sidebarOpen,
  setSidebarOpen,
}: Props) {
  // ── Core data ────────────────────────────────────────────────────────────
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(false);

  // ── Tab & search ─────────────────────────────────────────────────────────
  const [mainTab, setMainTab] = useState<"list" | "assignments">("list");
  const [search, setSearch] = useState("");

  // ── Invite / Edit modal ───────────────────────────────────────────────────
  const [showForm, setShowForm] = useState(false);
  const [editingSup, setEditingSup] = useState<Supervisor | null>(null);
  const [formFirst, setFormFirst] = useState("");
  const [formLast, setFormLast] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // ── Assignments tab ───────────────────────────────────────────────────────
  const [selectedBatch, setSelectedBatch] = useState<string>("");
  const [batchSups, setBatchSups] = useState<SupervisorBatchAssignment[]>([]);
  const [batchSupLoading, setBatchSupLoading] = useState(false);
  const [assignSupId, setAssignSupId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignMsg, setAssignMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  // ── Resend invite ─────────────────────────────────────────────────────────
  const [resendingId, setResendingId] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Supervisor | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // ─────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (orgId) load();
  }, [orgId]);

  async function load() {
    setLoading(true);
    try {
      const [supRes, batchRes] = await Promise.all([
        api.get(BASE_SUP(orgId), { withCredentials: true }),
        api.get(BASE_BATCH(orgId), { withCredentials: true }),
      ]);
      setSupervisors(supRes.data.data ?? []);
      setBatches(batchRes.data.data ?? []);
    } catch {
      /* handled by interceptor */
    } finally {
      setLoading(false);
    }
  }

  async function reloadSupervisors() {
    const res = await api.get(BASE_SUP(orgId), { withCredentials: true });
    setSupervisors(res.data.data ?? []);
  }

  // ── Invite / Edit ─────────────────────────────────────────────────────────
  function openInvite() {
    setEditingSup(null);
    setFormFirst("");
    setFormLast("");
    setFormEmail("");
    setFormPhone("");
    setFormError(null);
    setShowForm(true);
  }

  function openEdit(s: Supervisor) {
    setEditingSup(s);
    setFormFirst(s.firstName);
    setFormLast(s.lastName);
    setFormEmail(s.email);
    setFormPhone(s.phone ?? "");
    setFormError(null);
    setShowForm(true);
  }

  async function saveForm() {
    if (!formFirst.trim() || !formLast.trim() || !formEmail.trim()) {
      setFormError("First name, last name and email are required.");
      return;
    }
    setFormSaving(true);
    setFormError(null);
    try {
      if (editingSup) {
        const payload: UpdateSupervisorPayload = {
          firstName: formFirst,
          lastName: formLast,
          email: formEmail,
          phone: formPhone || undefined,
        };
        await api.put(`${BASE_SUP(orgId)}/${editingSup.id}`, payload, {
          withCredentials: true,
        });
      } else {
        const payload: CreateSupervisorPayload = {
          firstName: formFirst,
          lastName: formLast,
          email: formEmail,
          phone: formPhone || undefined,
        };
        await api.post(BASE_SUP(orgId), payload, { withCredentials: true });
      }
      setShowForm(false);
      await reloadSupervisors();
    } catch (e: any) {
      setFormError(e?.response?.data?.message ?? "Something went wrong.");
    } finally {
      setFormSaving(false);
    }
  }

  async function resendInvite(id: string) {
    setResendingId(id);
    try {
      await api.post(
        `${BASE_SUP(orgId)}/${id}/resend-invite`,
        {},
        { withCredentials: true },
      );
    } catch {
      /* ignore */
    } finally {
      setResendingId(null);
    }
  }

  // ── Assignments ───────────────────────────────────────────────────────────
  async function loadBatchSups(batchId: string) {
    if (!batchId) return;
    setBatchSupLoading(true);
    try {
      const res = await api.get(`${BASE_SUP(orgId)}/batch/${batchId}`, {
        withCredentials: true,
      });
      setBatchSups(res.data.data ?? []);
    } catch {
      setBatchSups([]);
    } finally {
      setBatchSupLoading(false);
    }
  }

  async function assignSupervisor() {
    if (!selectedBatch || !assignSupId) return;
    setAssigning(true);
    setAssignMsg(null);
    try {
      await api.post(
        `${BASE_SUP(orgId)}/batch/${selectedBatch}`,
        { supervisorId: assignSupId },
        { withCredentials: true },
      );
      setAssignSupId("");
      await loadBatchSups(selectedBatch);
      await reloadSupervisors();
      setAssignMsg({ type: "ok", text: "Supervisor assigned successfully." });
    } catch (e: any) {
      setAssignMsg({
        type: "err",
        text: e?.response?.data?.message ?? "Failed to assign.",
      });
    } finally {
      setAssigning(false);
    }
  }

  async function unassignSupervisor(supervisorId: string) {
    if (!confirm("Remove this supervisor from the batch?")) return;
    setRemovingId(supervisorId);
    try {
      await api.delete(
        `${BASE_SUP(orgId)}/batch/${selectedBatch}/${supervisorId}`,
        { withCredentials: true },
      );
      await loadBatchSups(selectedBatch);
      await reloadSupervisors();
    } catch {
      /* ignore */
    } finally {
      setRemovingId(null);
    }
  }

  // ── Derived ───────────────────────────────────────────────────────────────
  const filteredSupervisors = useMemo(() => {
    if (!search.trim()) return supervisors;
    const q = search.toLowerCase();
    return supervisors.filter(
      (s) =>
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q),
    );
  }, [supervisors, search]);

  // Supervisors not already assigned to the selected batch
  const unassignedSupervisors = useMemo(() => {
    const assignedIds = new Set(batchSups.map((b) => b.supervisorId));
    return supervisors.filter(
      (s) => !assignedIds.has(s.id) && s.status !== "inactive",
    );
  }, [supervisors, batchSups]);

  // ─────────────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-[#0d0523]">
        <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
      </div>
    );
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

      <div className="p-4 sm:p-6 space-y-5 pt-16 lg:pt-6">
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Supervisors
            </h1>
            <p className="text-slate-500 dark:text-white/40 text-sm mt-0.5">
              {supervisors.length} supervisors · {batches.length} batches
            </p>
          </div>
          {mainTab === "list" && (
            <button
              onClick={openInvite}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" /> Invite Supervisor
            </button>
          )}
        </div>

        {/* ── Tab switcher ────────────────────────────────────────────────── */}
        <div className="flex gap-1 bg-slate-100 dark:bg-white/5 p-1 rounded-xl w-fit">
          {(
            [
              ["list", UserCheck, "Supervisors"],
              ["assignments", BookOpen, "Batch Assignments"],
            ] as const
          ).map(([tab, Icon, label]) => (
            <button
              key={tab}
              onClick={() => setMainTab(tab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                mainTab === tab
                  ? "bg-white dark:bg-white/10 text-violet-700 dark:text-violet-300 shadow-sm"
                  : "text-slate-500 dark:text-white/40 hover:text-slate-700 dark:hover:text-white/60"
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        {/* ════════════════════ SUPERVISORS LIST TAB ════════════════════════ */}
        {mainTab === "list" && (
          <>
            {/* Search */}
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-white/30 pointer-events-none" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email…"
                className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/30 focus:outline-none focus:border-violet-500"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Stats row */}
            {supervisors.length > 0 && (
              <div className="grid grid-cols-3 gap-3 max-w-lg">
                {[
                  {
                    label: "Total",
                    value: supervisors.length,
                    color: "text-slate-700 dark:text-white",
                  },
                  {
                    label: "Active",
                    value: supervisors.filter((s) => s.status === "active")
                      .length,
                    color: "text-emerald-600 dark:text-emerald-400",
                  },
                  {
                    label: "Pending",
                    value: supervisors.filter((s) => s.status === "invited")
                      .length,
                    color: "text-amber-600 dark:text-amber-400",
                  },
                ].map(({ label, value, color }) => (
                  <div
                    key={label}
                    className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-xl px-4 py-3 text-center"
                  >
                    <div className={`text-lg font-bold ${color}`}>{value}</div>
                    <div className="text-[11px] text-slate-400 dark:text-white/30 mt-0.5">
                      {label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Table */}
            <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl overflow-hidden">
              {filteredSupervisors.length === 0 ? (
                <div className="py-16 text-center text-slate-400 dark:text-white/30 text-sm space-y-3">
                  <UserCheck className="w-8 h-8 mx-auto opacity-30" />
                  {search ? (
                    <p>
                      No supervisors match{" "}
                      <span className="font-semibold">"{search}"</span>
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <p>No supervisors yet.</p>
                      <button
                        onClick={openInvite}
                        className="inline-flex items-center gap-1.5 text-violet-500 hover:text-violet-400 text-xs font-semibold"
                      >
                        <Plus className="w-3.5 h-3.5" /> Invite your first
                        supervisor
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[600px]">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-white/8 bg-slate-50 dark:bg-white/3">
                        <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                          Supervisor
                        </th>
                        <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                          Email
                        </th>
                        <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                          Batches
                        </th>
                        <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                          Status
                        </th>
                        <th className="text-right px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSupervisors.map((s) => (
                        <tr
                          key={s.id}
                          className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/3 transition-colors group"
                        >
                          {/* Supervisor name + avatar */}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
                                {getInitials(s.firstName, s.lastName)}
                              </div>
                              <div>
                                <p className="text-slate-800 dark:text-white font-medium text-sm whitespace-nowrap">
                                  {s.firstName} {s.lastName}
                                </p>
                                {s.phone && (
                                  <p className="text-slate-400 dark:text-white/30 text-xs flex items-center gap-1 mt-0.5">
                                    <Phone className="w-2.5 h-2.5" /> {s.phone}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="px-4 py-3 text-slate-500 dark:text-white/50 text-xs">
                            {s.email}
                          </td>

                          {/* Assigned batches */}
                          <td className="px-4 py-3">
                            {s.assignedBatches.length === 0 ? (
                              <span className="text-slate-400 dark:text-white/25 text-xs">
                                None
                              </span>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                {s.assignedBatches.slice(0, 2).map((b) => (
                                  <StatusPill key={b.id} color="violet">
                                    {b.name}
                                  </StatusPill>
                                ))}
                                {s.assignedBatches.length > 2 && (
                                  <span className="text-xs text-slate-400 dark:text-white/30 self-center">
                                    +{s.assignedBatches.length - 2} more
                                  </span>
                                )}
                              </div>
                            )}
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3">
                            <StatusPill color={statusColor(s.status)}>
                              {statusLabel(s.status)}
                            </StatusPill>
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Resend invite — only for pending supervisors */}
                              {s.status === "invited" && (
                                <button
                                  onClick={() => resendInvite(s.id)}
                                  disabled={resendingId === s.id}
                                  title="Resend invite email"
                                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold transition-colors disabled:opacity-50"
                                >
                                  {resendingId === s.id ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Send className="w-3 h-3" />
                                  )}
                                  Resend
                                </button>
                              )}
                              {/* Edit */}
                              <button
                                onClick={() => openEdit(s)}
                                className="p-1.5 text-slate-400 dark:text-white/30 hover:text-violet-500 dark:hover:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                title="Edit supervisor"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              {/* Delete */}
                              <button
                                onClick={() => setDeleteTarget(s)}
                                className="p-1.5 text-slate-400 dark:text-white/30 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                title="Remove supervisor"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="px-4 py-2 border-t border-slate-100 dark:border-white/5 text-xs text-slate-400 dark:text-white/25">
                    Showing {filteredSupervisors.length} of {supervisors.length}{" "}
                    supervisors
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* ════════════════ BATCH ASSIGNMENTS TAB ════════════════════════════ */}
        {mainTab === "assignments" && (
          <div className="space-y-5">
            {/* Batch selector card */}
            <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-slate-800 dark:text-white mb-1">
                  Assign Supervisors to Batches
                </h2>
                <p className="text-xs text-slate-500 dark:text-white/40 leading-relaxed">
                  Select a batch to view and manage which supervisors are
                  responsible for it. A supervisor can manage multiple batches
                  simultaneously.
                </p>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <div className="flex-1 min-w-[200px]">
                  <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider block mb-1.5">
                    Select Batch
                  </label>
                  <select
                    value={selectedBatch}
                    onChange={(e) => {
                      setSelectedBatch(e.target.value);
                      setBatchSups([]);
                      setAssignMsg(null);
                      setAssignSupId("");
                      if (e.target.value) loadBatchSups(e.target.value);
                    }}
                    className="w-full appearance-none bg-white dark:bg-[#1b1138] border border-slate-300 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500 transition-colors"
                  >
                    <option
                      value=""
                      className="bg-white text-slate-900 dark:bg-[#1b1138] dark:text-white"
                    >
                      Choose a batch…
                    </option>
                    {batches.map((b) => (
                      <option
                        key={b.id}
                        value={b.id}
                        className="bg-white text-slate-900 dark:bg-[#1b1138] dark:text-white"
                      >
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                {batches.length === 0 && (
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    No batches found. Create batches first in the Students
                    section.
                  </p>
                )}
              </div>

              {/* Batch summary pills */}
              {selectedBatch && batchSups.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {batchSups.map((b) => (
                    <div
                      key={b.supervisorId}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 rounded-full text-xs text-violet-700 dark:text-violet-300 font-semibold"
                    >
                      <div className="w-4 h-4 rounded-full bg-violet-200 dark:bg-violet-500/30 flex items-center justify-center text-[9px] font-bold">
                        {b.supervisor.firstName[0]}
                        {b.supervisor.lastName[0]}
                      </div>
                      {b.supervisor.firstName} {b.supervisor.lastName}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Assign action */}
            {selectedBatch && (
              <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-slate-500 dark:text-white/40 uppercase tracking-wider">
                  Add Supervisor to this Batch
                </h3>

                <div className="flex flex-wrap gap-3 items-end">
                  <div className="flex-1 min-w-[200px]">
                    <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider block mb-1.5">
                      Supervisor
                    </label>
                    <select
                      value={assignSupId}
                      onChange={(e) => setAssignSupId(e.target.value)}
                      className="w-full appearance-none bg-white dark:bg-[#1b1138] border border-slate-300 dark:border-white/10 rounded-xl px-4 py-2.5  text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500 transition-colors"
                    >
                      <option
                        value=""
                        className="bg-white text-slate-900 dark:bg-[#1b1138] dark:text-white"
                      >
                        Select supervisor…
                      </option>
                      {unassignedSupervisors.map((s) => (
                        <option
                          key={s.id}
                          value={s.id}
                          className="bg-white text-slate-900 dark:bg-[#1b1138] dark:text-white"
                        >
                          {s.firstName} {s.lastName} — {s.email}
                        </option>
                      ))}
                    </select>
                    {unassignedSupervisors.length === 0 && (
                      <p className="text-xs text-slate-400 dark:text-white/30 mt-1">
                        All active supervisors are already assigned to this
                        batch.
                      </p>
                    )}
                  </div>
                  <button
                    onClick={assignSupervisor}
                    disabled={assigning || !assignSupId}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
                  >
                    {assigning ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <UserCheck className="w-4 h-4" />
                    )}
                    Assign
                  </button>
                </div>

                {assignMsg && (
                  <div
                    className={`flex items-start gap-2 p-3 rounded-xl text-sm ${
                      assignMsg.type === "ok"
                        ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20"
                        : "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-500/20"
                    }`}
                  >
                    {assignMsg.type === "ok" ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    {assignMsg.text}
                    <button
                      onClick={() => setAssignMsg(null)}
                      className="ml-auto opacity-50 hover:opacity-100"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Assigned supervisors for this batch */}
            {selectedBatch && (
              <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-100 dark:border-white/8">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                    Assigned Supervisors
                    {batchSups.length > 0 && (
                      <span className="ml-2 text-xs font-normal text-slate-400 dark:text-white/30">
                        ({batchSups.length})
                      </span>
                    )}
                  </h3>
                </div>

                {batchSupLoading ? (
                  <div className="py-10 flex justify-center">
                    <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
                  </div>
                ) : batchSups.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 dark:text-white/30 text-sm space-y-2">
                    <Users className="w-7 h-7 mx-auto opacity-30" />
                    <p>No supervisors assigned to this batch yet.</p>
                    <p className="text-xs">Use the form above to assign one.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-white/5">
                    {batchSups.map((b) => (
                      <div
                        key={b.supervisorId}
                        className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-white/3 transition-colors group"
                      >
                        {/* Avatar */}
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {getInitials(
                            b.supervisor.firstName,
                            b.supervisor.lastName,
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-slate-800 dark:text-white text-sm font-medium">
                            {b.supervisor.firstName} {b.supervisor.lastName}
                          </p>
                          <p className="text-slate-400 dark:text-white/30 text-xs truncate">
                            {b.supervisor.email}
                          </p>
                        </div>

                        {/* Status */}
                        <StatusPill color={statusColor(b.supervisor.status)}>
                          {statusLabel(b.supervisor.status)}
                        </StatusPill>

                        {/* Assigned date */}
                        <p className="text-slate-400 dark:text-white/25 text-xs hidden sm:block whitespace-nowrap">
                          Assigned {new Date(b.assignedAt).toLocaleDateString()}
                        </p>

                        {/* Remove */}
                        <button
                          onClick={() => unassignSupervisor(b.supervisorId)}
                          disabled={removingId === b.supervisorId}
                          className="opacity-0 group-hover:opacity-100 flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold transition-all disabled:opacity-50"
                          title="Remove from batch"
                        >
                          {removingId === b.supervisorId ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <X className="w-3 h-3" />
                          )}
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Delete Confirm Modal ── */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#12073a] border border-slate-200 dark:border-white/10 rounded-2xl p-6 w-full max-w-sm space-y-4 shadow-xl">
            {/* Icon */}
            <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-500/15 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6 text-red-500" />
            </div>

            {/* Text */}
            <div className="text-center space-y-1">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Remove Supervisor?
              </h2>
              <p className="text-sm text-slate-500 dark:text-white/40">
                <span className="font-semibold text-slate-700 dark:text-white/70">
                  {deleteTarget.firstName} {deleteTarget.lastName}
                </span>{" "}
                will immediately lose access to this organisation and all their
                batch assignments will be removed.
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleteLoading}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-white/8 text-slate-700 dark:text-white text-sm font-semibold hover:bg-slate-200 dark:hover:bg-white/12 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  setDeleteLoading(true);
                  try {
                    await api.delete(`${BASE_SUP(orgId)}/${deleteTarget.id}`, {
                      withCredentials: true,
                    });
                    await reloadSupervisors();
                    setDeleteTarget(null);
                  } catch {
                    /* ignore */
                  } finally {
                    setDeleteLoading(false);
                  }
                }}
                disabled={deleteLoading}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
              >
                {deleteLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                Yes, Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════ INVITE / EDIT MODAL ════════════════════════════════════ */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#12073a] border border-slate-200 dark:border-white/10 rounded-2xl p-6 w-full max-w-sm space-y-4 shadow-xl">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingSup ? "Edit Supervisor" : "Invite Supervisor"}
                </h2>
                {!editingSup && (
                  <p className="text-xs text-slate-400 dark:text-white/30 mt-0.5">
                    They'll receive an email to set their password.
                  </p>
                )}
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="text-slate-400 dark:text-white/40 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Fields */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider block mb-1.5">
                    First Name
                  </label>
                  <input
                    value={formFirst}
                    onChange={(e) => setFormFirst(e.target.value)}
                    placeholder="Jane"
                    className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-slate-900 dark:text-white text-sm placeholder:text-slate-400 dark:placeholder:text-white/30 focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider block mb-1.5">
                    Last Name
                  </label>
                  <input
                    value={formLast}
                    onChange={(e) => setFormLast(e.target.value)}
                    placeholder="Doe"
                    className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-slate-900 dark:text-white text-sm placeholder:text-slate-400 dark:placeholder:text-white/30 focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider block mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveForm()}
                  placeholder="jane@example.com"
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-slate-900 dark:text-white text-sm placeholder:text-slate-400 dark:placeholder:text-white/30 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider block mb-1.5">
                  Phone{" "}
                  <span className="text-slate-400 dark:text-white/25 font-normal normal-case">
                    (optional)
                  </span>
                </label>
                <input
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="+1 555 000 0000"
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-slate-900 dark:text-white text-sm placeholder:text-slate-400 dark:placeholder:text-white/30 focus:outline-none focus:border-violet-500"
                />
              </div>

            </div>

            {/* Error */}
            {formError && (
              <div className="flex items-start gap-2 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3 text-red-600 dark:text-red-300 text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {formError}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-white/8 text-slate-700 dark:text-white text-sm font-semibold hover:bg-slate-200 dark:hover:bg-white/12 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveForm}
                disabled={formSaving}
                className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
              >
                {formSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                {editingSup ? "Save Changes" : "Send Invite"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
