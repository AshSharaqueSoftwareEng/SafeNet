"use client";
import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Users,
  Plus,
  Trash2,
  Edit2,
  Upload,
  X,
  Check,
  Menu,
  Loader2,
  FileSpreadsheet,
  Code2,
  AlertCircle,
  Key,
  Send,
  CheckCircle2,
  Clock,
  Search,
  UserPlus,
  Mail,
  MailCheck,
  ShieldCheck,
  RotateCcw,
  UserCheck,
} from "lucide-react";
import api from "../../lib/api";

interface Batch {
  id: string;
  name: string;
  description?: string;
}
interface Student {
  user_id: number;
  firstName: string;
  lastName: string;
  email: string;
  batchId: string | null;
}
interface TrackingCode {
  id: string;
  code: string;
  email: string;
  usedAt: string | null;
  emailSentAt: string | null;
  createdAt: string;
}
interface Supervisor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
}
interface BatchSupervisor {
  id: string;
  firstName: string;
  lastName: string;
}

interface Props {
  orgId: string;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
}

const BASE_BATCH = (orgId: string) => `/batches/org/${orgId}`;
const BASE_STUDENT = (orgId: string) => `/students/org/${orgId}`;
const BASE_SUP = (orgId: string) => `/supervisors/org/${orgId}`;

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

export default function StudentsDashboard({
  orgId,
  sidebarOpen,
  setSidebarOpen,
}: Props) {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [mainTab, setMainTab] = useState<"students" | "tracking">("students");

  // ── Supervisors ───────────────────────────────────────────────────────────
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [batchSupervisors, setBatchSupervisors] = useState<
    Record<string, BatchSupervisor | null>
  >({});

  // Students tab
  const [activeBatch, setActiveBatch] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [assigningStudent, setAssigningStudent] = useState<Student | null>(
    null,
  );
  const [assignBatchId, setAssignBatchId] = useState("");
  const [assignSaving, setAssignSaving] = useState(false);

  // Tracking tab
  const [tcBatch, setTcBatch] = useState<string>("");
  const [tcCodes, setTcCodes] = useState<TrackingCode[]>([]);
  const [tcLoading, setTcLoading] = useState(false);
  const [tcFilter, setTcFilter] = useState<
    "all" | "unused" | "sent" | "activated"
  >("all");
  const [tcMsg, setTcMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);

  // Invite email modal
  const [showInvite, setShowInvite]         = useState(false);
  const [inviteSelected, setInviteSelected] = useState<Set<number>>(new Set());
  const [inviteSending, setInviteSending]   = useState(false);
  const [inviteResult, setInviteResult]     = useState<{ sent: string[]; failed: string[] } | null>(null);

  // Batch form — now includes supervisorId
  const [showBatchForm, setShowBatchForm] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [batchName, setBatchName] = useState("");
  const [batchDesc, setBatchDesc] = useState("");
  const [batchSupId, setBatchSupId] = useState(""); // ← new
  const [batchSaving, setBatchSaving] = useState(false);

  // Upload modal — now includes supervisorId
  const [showUpload, setShowUpload] = useState(false);
  const [uploadTab, setUploadTab] = useState<"excel" | "json">("excel");
  const [uploadBatch, setUploadBatch] = useState("");
  const [uploadSupId, setUploadSupId] = useState(""); // ← new
  const [jsonText, setJsonText] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    created: string[];
    skipped: string[];
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showInlineBatch, setShowInlineBatch] = useState(false);
  const [inlineBatchName, setInlineBatchName] = useState("");
  const [inlineBatchSupId, setInlineBatchSupId] = useState(""); // ← new
  const [inlineBatchSaving, setInlineBatchSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (orgId) load();
  }, [orgId]);

  async function load() {
    setLoading(true);
    try {
      const [bRes, sRes, supRes] = await Promise.all([
        api.get(BASE_BATCH(orgId), { withCredentials: true }),
        api.get(BASE_STUDENT(orgId), { withCredentials: true }),
        api.get(BASE_SUP(orgId), { withCredentials: true }),
      ]);
      const loadedBatches: Batch[] = bRes.data.data ?? [];
      setBatches(loadedBatches);
      setStudents(sRes.data.data ?? []);
      setSupervisors(supRes.data.data ?? []);
      loadBatchSupervisors(loadedBatches);
    } catch {
      /* handled by interceptor */
    } finally {
      setLoading(false);
    }
  }

  async function loadBatchSupervisors(batchList: Batch[]) {
    const results: Record<string, BatchSupervisor | null> = {};
    await Promise.allSettled(
      batchList.map(async (b) => {
        try {
          const res = await api.get(`${BASE_SUP(orgId)}/batch/${b.id}`, {
            withCredentials: true,
          });
          const list = res.data.data ?? [];
          results[b.id] =
            list.length > 0
              ? {
                  id: list[0].supervisor.id,
                  firstName: list[0].supervisor.firstName,
                  lastName: list[0].supervisor.lastName,
                }
              : null;
        } catch {
          results[b.id] = null;
        }
      }),
    );
    setBatchSupervisors(results);
  }

  async function reloadStudents() {
    const res = await api.get(BASE_STUDENT(orgId), { withCredentials: true });
    setStudents(res.data.data ?? []);
  }

  // ── Assign supervisor to a batch ──────────────────────────────────────────
  async function assignSupervisorToBatch(
    batchId: string,
    supervisorId: string,
  ) {
    if (!supervisorId) return;
    try {
      await api.post(
        `${BASE_SUP(orgId)}/batch/${batchId}`,
        { supervisorId },
        { withCredentials: true },
      );
    } catch {
      /* ignore — not critical */
    }
  }

  // ── Batch CRUD ────────────────────────────────────────────────────────────
  function openNewBatch() {
    setEditingBatch(null);
    setBatchName("");
    setBatchDesc("");
    setBatchSupId("");
    setShowBatchForm(true);
  }
  function openEditBatch(b: Batch) {
    setEditingBatch(b);
    setBatchName(b.name);
    setBatchDesc(b.description ?? "");
    // Pre-fill current supervisor if assigned
    const cur = batchSupervisors[b.id];
    setBatchSupId(cur?.id ?? "");
    setShowBatchForm(true);
  }

  async function saveBatch() {
    if (!batchName.trim()) return;
    setBatchSaving(true);
    try {
      let batchId = editingBatch?.id;
      if (editingBatch) {
        await api.put(
          `${BASE_BATCH(orgId)}/${editingBatch.id}`,
          { name: batchName, description: batchDesc },
          { withCredentials: true },
        );
      } else {
        const res = await api.post(
          BASE_BATCH(orgId),
          { name: batchName, description: batchDesc },
          { withCredentials: true },
        );
        batchId = res.data.data?.id ?? res.data.id;
      }
      // Assign supervisor if selected
      if (batchId && batchSupId) {
        await assignSupervisorToBatch(batchId, batchSupId);
      }
      setShowBatchForm(false);
      await load();
    } catch {
      /* ignore */
    } finally {
      setBatchSaving(false);
    }
  }

  async function deleteBatch(id: string) {
    if (!confirm("Delete this batch? Students will become unassigned.")) return;
    await api.delete(`${BASE_BATCH(orgId)}/${id}`, { withCredentials: true });
    if (activeBatch === id) setActiveBatch("all");
    await load();
  }

  // ── Inline batch creation inside upload modal ─────────────────────────────
  async function saveInlineBatch() {
    if (!inlineBatchName.trim()) return;
    setInlineBatchSaving(true);
    try {
      const res = await api.post(
        BASE_BATCH(orgId),
        { name: inlineBatchName },
        { withCredentials: true },
      );
      const newId = res.data.data?.id ?? res.data.id;
      // Assign supervisor if selected
      if (newId && inlineBatchSupId) {
        await assignSupervisorToBatch(newId, inlineBatchSupId);
      }
      await load();
      setUploadBatch(newId ?? "");
      setUploadSupId(inlineBatchSupId);
      setShowInlineBatch(false);
      setInlineBatchName("");
      setInlineBatchSupId("");
    } catch {
      /* ignore */
    } finally {
      setInlineBatchSaving(false);
    }
  }

  // ── Assign batch to student ───────────────────────────────────────────────
  async function assignBatch() {
    if (!assigningStudent) return;
    setAssignSaving(true);
    try {
      await api.put(
        `${BASE_STUDENT(orgId)}/${assigningStudent.user_id}`,
        { batchId: assignBatchId || null },
        { withCredentials: true },
      );
      await reloadStudents();
      setAssigningStudent(null);
    } catch {
      /* ignore */
    } finally {
      setAssignSaving(false);
    }
  }

  // ── Upload ────────────────────────────────────────────────────────────────
  async function handleUpload() {
    setUploadError(null);
    setUploadResult(null);
    setUploading(true);
    try {
      let finalBatchId = uploadBatch;

      if (uploadTab === "excel") {
        if (!uploadFile) {
          setUploadError("Select an Excel file first.");
          setUploading(false);
          return;
        }
        const form = new FormData();
        form.append("file", uploadFile);
        if (uploadBatch) form.append("batchId", uploadBatch);
        const res = await api.post(`/students/org/${orgId}/bulk`, form, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        });
        setUploadResult(res.data.data);
      } else {
        let parsed: unknown;
        try {
          parsed = JSON.parse(jsonText);
        } catch {
          setUploadError("Invalid JSON.");
          setUploading(false);
          return;
        }
        const res = await api.post(
          `/students/org/${orgId}/bulk`,
          {
            students: JSON.stringify(parsed),
            batchId: uploadBatch || undefined,
          },
          { withCredentials: true },
        );
        setUploadResult(res.data.data);
      }

      // After upload, assign supervisor to the batch if selected
      if (finalBatchId && uploadSupId) {
        await assignSupervisorToBatch(finalBatchId, uploadSupId);
        await load(); // reload so chip shows the supervisor
      } else {
        await reloadStudents();
      }
    } catch (e: any) {
      setUploadError(e?.response?.data?.message ?? "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  // ── Invite emails ────────────────────────────────────────────────────────
  async function sendInviteEmails() {
    setInviteSending(true);
    setInviteResult(null);
    try {
      const body = inviteSelected.size > 0
        ? { studentIds: Array.from(inviteSelected) }
        : {};
      const res = await api.post(`/students/org/${orgId}/invite-email`, body, { withCredentials: true });
      setInviteResult(res.data.data);
    } catch (e: any) {
      setInviteResult({ sent: [], failed: [e?.response?.data?.message ?? "Request failed"] });
    } finally {
      setInviteSending(false);
    }
  }

  // ── Tracking codes ────────────────────────────────────────────────────────
  async function loadCodes(batchId: string) {
    if (!batchId) return;
    setTcLoading(true);
    try {
      const res = await api.get(`/tracking-codes/${orgId}/${batchId}`, {
        withCredentials: true,
      });
      setTcCodes(res.data.data ?? []);
    } catch {
      setTcCodes([]);
    } finally {
      setTcLoading(false);
    }
  }

  async function tcGenerate() {
    if (!tcBatch) return;
    setTcLoading(true);
    setTcMsg(null);
    try {
      const res = await api.post(
        `/tracking-codes/${orgId}/${tcBatch}/generate`,
        {},
        { withCredentials: true },
      );
      await loadCodes(tcBatch);
      setTcMsg({ type: "ok", text: res.data.message ?? "Codes generated." });
    } catch (e: any) {
      setTcMsg({
        type: "err",
        text: e?.response?.data?.message ?? "Failed to generate.",
      });
    } finally {
      setTcLoading(false);
    }
  }

  async function tcSendAll() {
    if (!tcBatch) return;
    setTcLoading(true);
    setTcMsg(null);
    try {
      const res = await api.post(
        `/tracking-codes/${orgId}/${tcBatch}/send`,
        {},
        { withCredentials: true },
      );
      await loadCodes(tcBatch);
      setTcMsg({ type: "ok", text: res.data.message ?? "Emails sent." });
    } catch (e: any) {
      setTcMsg({
        type: "err",
        text: e?.response?.data?.message ?? "Failed to send.",
      });
    } finally {
      setTcLoading(false);
    }
  }

  async function tcRegenerate() {
    if (!tcBatch) return;
    if (!confirm("Delete all unused codes and generate fresh ones?")) return;
    setTcLoading(true);
    setTcMsg(null);
    try {
      await api.delete(`/tracking-codes/${orgId}/${tcBatch}/unused`, {
        withCredentials: true,
      });
      await api.post(
        `/tracking-codes/${orgId}/${tcBatch}/generate`,
        {},
        { withCredentials: true },
      );
      await loadCodes(tcBatch);
      setTcMsg({ type: "ok", text: "Fresh codes generated." });
    } catch (e: any) {
      setTcMsg({ type: "err", text: e?.response?.data?.message ?? "Failed." });
    } finally {
      setTcLoading(false);
    }
  }

  async function tcSendOne(codeRow: TrackingCode) {
    setSendingId(codeRow.id);
    try {
      await api.post(
        `/tracking-codes/${orgId}/${tcBatch}/send-one`,
        { codeId: codeRow.id },
        { withCredentials: true },
      );
      await loadCodes(tcBatch);
    } catch {
      /* ignore */
    } finally {
      setSendingId(null);
    }
  }

  async function tcGenerateOne(email: string) {
    setSendingId(email as any);
    try {
      await api.post(
        `/tracking-codes/${orgId}/${tcBatch}/generate`,
        {},
        { withCredentials: true },
      );
      await loadCodes(tcBatch);
    } catch {
      /* ignore */
    } finally {
      setSendingId(null);
    }
  }

  async function tcRegenerateOne(codeRow: TrackingCode) {
    setSendingId(codeRow.id);
    try {
      await api.delete(`/tracking-codes/${orgId}/${tcBatch}/unused-one`, {
        data: { codeId: codeRow.id },
        withCredentials: true,
      });
      await api.post(
        `/tracking-codes/${orgId}/${tcBatch}/generate`,
        {},
        { withCredentials: true },
      );
      await api.post(
        `/tracking-codes/${orgId}/${tcBatch}/send-one-by-email`,
        { email: codeRow.email },
        { withCredentials: true },
      );
      await loadCodes(tcBatch);
    } catch {
      /* ignore */
    } finally {
      setSendingId(null);
    }
  }

  // ── Derived ───────────────────────────────────────────────────────────────
  const filteredStudents = useMemo(() => {
    let list =
      activeBatch === "all"
        ? students
        : students.filter((s) => s.batchId === activeBatch);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          `${s.firstName} ${s.lastName}`.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q),
      );
    }
    return list;
  }, [students, activeBatch, search]);

  const filteredCodes = useMemo(() => {
    if (tcFilter === "all") return tcCodes;
    if (tcFilter === "activated") return tcCodes.filter((c) => c.usedAt);
    if (tcFilter === "sent")
      return tcCodes.filter((c) => c.emailSentAt && !c.usedAt);
    if (tcFilter === "unused")
      return tcCodes.filter((c) => !c.usedAt && !c.emailSentAt);
    return tcCodes;
  }, [tcCodes, tcFilter]);

  const batchLabel = (id: string | null) =>
    batches.find((b) => b.id === id)?.name ?? null;
  const activeSupervisors = supervisors.filter(
    (s) => s.status === "active" || s.status === "invited",
  );
  const tcStats = {
    total: tcCodes.length,
    activated: tcCodes.filter((c) => c.usedAt).length,
    sent: tcCodes.filter((c) => c.emailSentAt && !c.usedAt).length,
    unused: tcCodes.filter((c) => !c.usedAt && !c.emailSentAt).length,
  };

  // ── Supervisor select dropdown — reusable inside modals ───────────────────
  function SupervisorSelect({
    value,
    onChange,
    label = "Assign Supervisor",
  }: {
    value: string;
    onChange: (v: string) => void;
    label?: string;
  }) {
    return (
      <div>
        <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider block mb-1.5">
          {label}{" "}
          <span className="text-slate-400 dark:text-white/25 font-normal normal-case">
            (optional)
          </span>
        </label>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none bg-white dark:bg-[#1b1138]border border-slate-300 dark:border-white/10 rounded-xl px-4 py-2.5text-sm text-slate-900 dark:text-whitefocus:outline-none focus:border-violet-500transition-colors"
        >
          <option
            value=""
            className="bg-white text-slate-900 dark:bg-[#1b1138] dark:text-white"
          >
            — No supervisor —
          </option>
          {activeSupervisors.map((s) => (
            <option
              key={s.id}
              value={s.id}
              className="bg-white text-slate-900 dark:bg-[#1b1138] dark:text-white"
            >
              {s.firstName} {s.lastName} — {s.email}
              {s.status === "invited" ? " (invited)" : ""}
            </option>
          ))}
        </select>
        {activeSupervisors.length === 0 && (
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            No supervisors yet. Invite one from the Supervisors section.
          </p>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-[#0d0523]">
        <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-auto bg-slate-50 dark:bg-[#0d0523]">
      <button
        onClick={() => setSidebarOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-30 bg-white dark:bg-white/10 text-slate-700 dark:text-white p-2 rounded-xl shadow border border-slate-200 dark:border-white/10 backdrop-blur-sm"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="p-4 sm:p-6 space-y-5 pt-16 lg:pt-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Students
            </h1>
            <p className="text-slate-500 dark:text-white/40 text-sm mt-0.5">
              {students.length} students · {batches.length} batches
            </p>
          </div>
          {mainTab === "students" && (
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => { setShowInvite(true); setInviteSelected(new Set()); setInviteResult(null); }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
              >
                <Mail className="w-4 h-4" /> Send Invites
              </button>
              <button
                onClick={() => {
                  setShowUpload(true);
                  setUploadResult(null);
                  setUploadError(null);
                  setUploadFile(null);
                  setJsonText("");
                  setUploadBatch("");
                  setUploadSupId("");
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors"
              >
                <Upload className="w-4 h-4" /> Bulk Upload
              </button>
              <button
                onClick={openNewBatch}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-white/8 hover:bg-slate-100 dark:hover:bg-white/12 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-white text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" /> New Batch
              </button>
            </div>
          )}
        </div>

        {/* Tab switcher */}
        <div className="flex gap-1 bg-slate-100 dark:bg-white/5 p-1 rounded-xl w-fit">
          {(
            [
              ["students", Users, "Students"],
              ["tracking", Key, "Tracking Codes"],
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

        {/* ════════════ STUDENTS TAB ════════════ */}
        {mainTab === "students" && (
          <>
            {/* Batch chips with supervisor badge */}
            <div className="flex flex-wrap gap-2 items-start">
              <button
                onClick={() => setActiveBatch("all")}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  activeBatch === "all"
                    ? "bg-violet-600 border-violet-500 text-white"
                    : "bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 dark:text-white/50 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                All ({students.length})
              </button>
              {batches.map((b) => {
                const sup = batchSupervisors[b.id];
                return (
                  <div key={b.id} className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={() => setActiveBatch(b.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                          activeBatch === b.id
                            ? "bg-violet-600 border-violet-500 text-white"
                            : "bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 dark:text-white/50 hover:text-slate-800 dark:hover:text-white"
                        }`}
                      >
                        {b.name} (
                        {students.filter((s) => s.batchId === b.id).length})
                      </button>
                      <button
                        onClick={() => openEditBatch(b)}
                        className="p-1 text-slate-400 dark:text-white/30 hover:text-slate-700 dark:hover:text-white/70 transition-colors rounded"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => deleteBatch(b.id)}
                        className="p-1 text-slate-400 dark:text-white/30 hover:text-red-500 transition-colors rounded"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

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

            {/* Student table */}
            {/* Student table */}
            <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl overflow-hidden">
              {filteredStudents.length === 0 ? (
                <div className="py-16 text-center text-slate-400 dark:text-white/30 text-sm space-y-3">
                  <Users className="w-8 h-8 mx-auto opacity-30" />
                  {search ? (
                    <p>
                      No students match{" "}
                      <span className="font-semibold">"{search}"</span>
                    </p>
                  ) : activeBatch === "all" ? (
                    <div className="space-y-2">
                      <p>No students enrolled yet.</p>
                      <button
                        onClick={() => {
                          setShowUpload(true);
                          setUploadResult(null);
                          setUploadError(null);
                          setUploadFile(null);
                          setJsonText("");
                          setUploadBatch("");
                          setUploadSupId("");
                        }}
                        className="inline-flex items-center gap-1.5 text-violet-500 hover:text-violet-400 text-xs font-semibold"
                      >
                        <Upload className="w-3.5 h-3.5" /> Bulk Upload Students
                      </button>
                    </div>
                  ) : (
                    <p>No students in this batch.</p>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[500px]">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-white/8 bg-slate-50 dark:bg-white/3">
                        <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                          Name
                        </th>
                        <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                          Email
                        </th>
                        <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                          Batch
                        </th>
                        <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                          Supervisor
                        </th>
                        <th className="text-right px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((s) => {
                        const batch = batches.find((b) => b.id === s.batchId);
                        const sup = s.batchId
                          ? batchSupervisors[s.batchId]
                          : null;
                        return (
                          <tr
                            key={s.user_id}
                            className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/3 transition-colors group"
                          >
                            {/* ── Student name ── */}
                            <td className="px-4 py-3 text-slate-800 dark:text-white font-medium whitespace-nowrap">
                              {s.firstName} {s.lastName}
                            </td>

                            {/* ── Email ── */}
                            <td className="px-4 py-3 text-slate-500 dark:text-white/50 text-xs">
                              {s.email}
                            </td>

                            {/* ── Batch name ── */}
                            <td className="px-4 py-3">
                              {batch ? (
                                <StatusPill color="violet">
                                  {batch.name}
                                </StatusPill>
                              ) : (
                                <button
                                  onClick={() => {
                                    setAssigningStudent(s);
                                    setAssignBatchId("");
                                  }}
                                  className="flex items-center gap-1 text-amber-600 dark:text-amber-400 text-xs font-semibold hover:text-amber-500 transition-colors"
                                >
                                  <UserPlus className="w-3 h-3" /> Assign batch
                                </button>
                              )}
                            </td>

                            {/* ── Supervisor name ── */}
                            <td className="px-4 py-3">
                              {sup ? (
                                <span className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-white/50">
                                  <div className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-white text-[9px] font-bold shrink-0">
                                    {sup.firstName[0]}
                                    {sup.lastName[0]}
                                  </div>
                                  {sup.firstName} {sup.lastName}
                                </span>
                              ) : (
                                <span className="text-slate-300 dark:text-white/20 text-xs">
                                  —
                                </span>
                              )}
                            </td>

                            {/* ── Actions ── */}
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-1">
                                {/* Send invite email */}
                                <button
                                  onClick={async () => {
                                    try {
                                      await api.post(`/students/org/${orgId}/invite-email`, { studentIds: [s.user_id] }, { withCredentials: true });
                                      alert(`Invite sent to ${s.email}`);
                                    } catch { alert("Failed to send invite."); }
                                  }}
                                  title="Send invite email"
                                  className="p-1.5 text-slate-400 dark:text-white/30 hover:text-emerald-500 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-all"
                                >
                                  <Mail className="w-3.5 h-3.5" />
                                </button>

                                {/* Edit batch assignment */}
                                <button
                                  onClick={() => {
                                    setAssigningStudent(s);
                                    setAssignBatchId(s.batchId ?? "");
                                  }}
                                  title="Change batch"
                                  className="p-1.5 text-slate-400 dark:text-white/30 hover:text-violet-500 dark:hover:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-500/10 rounded-lg transition-all"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>

                                {/* Remove from batch */}
                                {s.batchId && (
                                  <button
                                    onClick={async () => {
                                      if (!confirm(`Remove ${s.firstName} from batch?`)) return;
                                      try {
                                        await api.put(`${BASE_STUDENT(orgId)}/${s.user_id}`, { batchId: null }, { withCredentials: true });
                                        await reloadStudents();
                                      } catch { /* ignore */ }
                                    }}
                                    title="Remove from batch"
                                    className="p-1.5 text-slate-400 dark:text-white/30 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <div className="px-4 py-2 border-t border-slate-100 dark:border-white/5 text-xs text-slate-400 dark:text-white/25">
                    Showing {filteredStudents.length} of {students.length}{" "}
                    students
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* ════════════ TRACKING CODES TAB ════════════ */}
        {mainTab === "tracking" && (
          <div className="space-y-5">
            <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-slate-800 dark:text-white mb-1">
                  Extension Tracking Codes
                </h2>
                <p className="text-xs text-slate-500 dark:text-white/40 leading-relaxed">
                  Generate a one-time code per student, then email them
                  individually or all at once.
                </p>
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex-1 min-w-50">
                  <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider block mb-1.5">
                    Select Batch
                  </label>
                  <select
                    value={tcBatch}
                    onChange={(e) => {
                      setTcBatch(e.target.value);
                      setTcCodes([]);
                      setTcMsg(null);
                      setTcFilter("all");
                      if (e.target.value) loadCodes(e.target.value);
                    }}
                    className="w-full appearance-none bg-white dark:bg-[#1b1138] border border-slate-300 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-whitefocus:outline-none focus:border-violet-500 transition-colors"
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
              </div>
              {tcBatch && tcCodes.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  {[
                    {
                      label: "Total",
                      value: tcStats.total,
                      color: "text-slate-700 dark:text-white",
                    },
                    {
                      label: "Activated",
                      value: tcStats.activated,
                      color: "text-emerald-600 dark:text-emerald-400",
                    },
                    {
                      label: "Sent / Pending",
                      value: tcStats.sent,
                      color: "text-amber-600 dark:text-amber-400",
                    },
                    {
                      label: "Not Sent",
                      value: tcStats.unused,
                      color: "text-slate-500 dark:text-white/40",
                    },
                  ].map(({ label, value, color }) => (
                    <div
                      key={label}
                      className="bg-slate-50 dark:bg-white/4 border border-slate-200 dark:border-white/8 rounded-xl px-4 py-3 text-center"
                    >
                      <div className={`text-lg font-bold ${color}`}>
                        {value}
                      </div>
                      <div className="text-[11px] text-slate-400 dark:text-white/30 mt-0.5">
                        {label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {tcBatch && (
              <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-slate-500 dark:text-white/40 uppercase tracking-wider">
                  Actions
                </h3>
                <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-white/4 border border-slate-200 dark:border-white/8">
                  <span className="w-6 h-6 rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-white mb-0.5">
                      Generate Codes
                    </p>
                    <p className="text-xs text-slate-500 dark:text-white/40">
                      Creates one code per student who doesn't have one yet.
                    </p>
                  </div>
                  <button
                    onClick={tcGenerate}
                    disabled={tcLoading}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors shrink-0"
                  >
                    {tcLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Key className="w-4 h-4" />
                    )}{" "}
                    Generate
                  </button>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-white/4 border border-slate-200 dark:border-white/8">
                  <span className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-white mb-0.5">
                      Send All Unsent Emails
                    </p>
                    <p className="text-xs text-slate-500 dark:text-white/40">
                      Emails every student who has a code but hasn't received it
                      yet.
                      {tcStats.unused > 0 && (
                        <span className="text-amber-600 dark:text-amber-400 font-semibold">
                          {" "}
                          {tcStats.unused} pending.
                        </span>
                      )}
                    </p>
                  </div>
                  <button
                    onClick={tcSendAll}
                    disabled={tcLoading || tcStats.unused === 0}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors shrink-0"
                  >
                    {tcLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Mail className="w-4 h-4" />
                    )}{" "}
                    Send All
                  </button>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-white/4 border border-slate-200 dark:border-white/8">
                  <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-white/40 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ↺
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-white mb-0.5">
                      Regenerate Unused Codes
                    </p>
                    <p className="text-xs text-slate-500 dark:text-white/40">
                      Deletes all unused codes and creates fresh ones.
                    </p>
                  </div>
                  <button
                    onClick={tcRegenerate}
                    disabled={tcLoading}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-white/8 hover:bg-slate-100 dark:hover:bg-white/12 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-white text-sm font-semibold transition-colors shrink-0 disabled:opacity-50"
                  >
                    <RotateCcw className="w-4 h-4" /> Regenerate
                  </button>
                </div>
                {tcMsg && (
                  <div
                    className={`flex items-start gap-2 p-3 rounded-xl text-sm ${tcMsg.type === "ok" ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20" : "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-500/20"}`}
                  >
                    {tcMsg.type === "ok" ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    {tcMsg.text}
                    <button
                      onClick={() => setTcMsg(null)}
                      className="ml-auto opacity-50 hover:opacity-100"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {tcBatch && (
              <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl overflow-hidden">
                {tcCodes.length > 0 && (
                  <div className="flex gap-1 p-3 border-b border-slate-100 dark:border-white/8 overflow-x-auto">
                    {(["all", "unused", "sent", "activated"] as const).map(
                      (f) => (
                        <button
                          key={f}
                          onClick={() => setTcFilter(f)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${tcFilter === f ? "bg-violet-600 text-white" : "text-slate-500 dark:text-white/40 hover:text-slate-700 dark:hover:text-white bg-slate-100 dark:bg-white/5"}`}
                        >
                          {f === "all"
                            ? `All (${tcStats.total})`
                            : f === "unused"
                              ? `Not Sent (${tcStats.unused})`
                              : f === "sent"
                                ? `Awaiting Activation (${tcStats.sent})`
                                : `Activated (${tcStats.activated})`}
                        </button>
                      ),
                    )}
                  </div>
                )}
                {tcLoading ? (
                  <div className="py-12 flex justify-center">
                    <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
                  </div>
                ) : tcCodes.length === 0 ? (
                  <div className="py-14 text-center text-slate-400 dark:text-white/30 text-sm space-y-2">
                    <Key className="w-7 h-7 mx-auto opacity-30" />
                    <p>
                      No codes yet. Click{" "}
                      <span className="font-semibold">Generate</span> above.
                    </p>
                  </div>
                ) : filteredCodes.length === 0 ? (
                  <div className="py-10 text-center text-slate-400 dark:text-white/30 text-sm">
                    No codes match this filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm min-w-[600px]">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-white/8 bg-slate-50 dark:bg-white/3">
                          <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                            Code
                          </th>
                          <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                            Student Email
                          </th>
                          <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                            Email Status
                          </th>
                          <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                            Activation
                          </th>
                          <th className="text-right px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCodes.map((c) => (
                          <tr
                            key={c.id}
                            className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/3 transition-colors"
                          >
                            <td className="px-4 py-3 font-mono text-xs font-bold text-violet-700 dark:text-violet-300 tracking-widest whitespace-nowrap">
                              {c.code}
                            </td>
                            <td className="px-4 py-3 text-slate-500 dark:text-white/50 text-xs">
                              {c.email}
                            </td>
                            <td className="px-4 py-3">
                              {c.emailSentAt ? (
                                <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                                  <MailCheck className="w-3.5 h-3.5" /> Sent
                                </span>
                              ) : (
                                <span className="flex items-center gap-1.5 text-slate-400 dark:text-white/25 text-xs">
                                  <Clock className="w-3.5 h-3.5" /> Not sent
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              {c.usedAt ? (
                                <StatusPill color="green">
                                  <span className="flex items-center gap-1">
                                    <ShieldCheck className="w-3 h-3 inline" />{" "}
                                    Activated
                                  </span>
                                </StatusPill>
                              ) : (
                                <StatusPill color="slate">Unused</StatusPill>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                <button
                                  onClick={() => tcGenerateOne(c.email)}
                                  disabled={sendingId === c.id}
                                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                                >
                                  {sendingId === c.id ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Key className="w-3 h-3" />
                                  )}{" "}
                                  Generate
                                </button>
                                <button
                                  onClick={() => tcSendOne(c)}
                                  disabled={sendingId === c.id}
                                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                                >
                                  {sendingId === c.id ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Send className="w-3 h-3" />
                                  )}{" "}
                                  {c.emailSentAt ? "Resend" : "Send"}
                                </button>
                                <button
                                  onClick={() => tcRegenerateOne(c)}
                                  disabled={sendingId === c.id}
                                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-white/8 hover:bg-slate-100 dark:hover:bg-white/15 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white/60 text-xs font-semibold transition-colors disabled:opacity-50"
                                >
                                  <RotateCcw className="w-3 h-3" /> Regen
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ════════ INVITE EMAIL MODAL ════════ */}
      {showInvite && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#12073a] border border-slate-200 dark:border-white/10 rounded-2xl w-full max-w-lg shadow-xl flex flex-col max-h-[80vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/8 shrink-0">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Send Invite Emails</h2>
                <p className="text-xs text-slate-500 dark:text-white/40 mt-0.5">
                  Select students or leave all unchecked to invite everyone.
                </p>
              </div>
              <button onClick={() => setShowInvite(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Student list */}
            <div className="overflow-y-auto flex-1 px-6 py-3 space-y-1">
              {/* Select all toggle */}
              <button
                onClick={() => setInviteSelected(
                  inviteSelected.size === students.length
                    ? new Set()
                    : new Set(students.map(s => s.user_id))
                )}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-white/4 transition-colors text-left"
              >
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                  inviteSelected.size === students.length && students.length > 0
                    ? "bg-emerald-500 border-emerald-500"
                    : "border-slate-300 dark:border-white/20"
                }`}>
                  {inviteSelected.size === students.length && students.length > 0 && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                </div>
                <span className="text-sm font-semibold text-slate-700 dark:text-white/80">
                  {inviteSelected.size === students.length && students.length > 0 ? "Deselect all" : `Select all (${students.length})`}
                </span>
              </button>

              <div className="border-t border-slate-100 dark:border-white/6 my-1" />

              {students.map(s => (
                <button
                  key={s.user_id}
                  onClick={() => setInviteSelected(prev => {
                    const next = new Set(prev);
                    next.has(s.user_id) ? next.delete(s.user_id) : next.add(s.user_id);
                    return next;
                  })}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-white/4 transition-colors text-left"
                >
                  <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                    inviteSelected.has(s.user_id)
                      ? "bg-emerald-500 border-emerald-500"
                      : "border-slate-300 dark:border-white/20"
                  }`}>
                    {inviteSelected.has(s.user_id) && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                  </div>
                  <div className="w-7 h-7 rounded-full bg-violet-500/15 flex items-center justify-center shrink-0 text-xs font-bold text-violet-600 dark:text-violet-300">
                    {s.firstName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-white truncate">{s.firstName} {s.lastName}</p>
                    <p className="text-xs text-slate-400 dark:text-white/35 truncate">{s.email}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Result */}
            {inviteResult && (
              <div className={`mx-6 mb-3 px-4 py-3 rounded-xl text-sm border ${
                inviteResult.failed.length === 0
                  ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                  : "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-300"
              }`}>
                <p className="font-semibold">
                  {inviteResult.sent.length} sent{inviteResult.failed.length > 0 ? `, ${inviteResult.failed.length} failed` : " successfully ✓"}
                </p>
                {inviteResult.failed.length > 0 && (
                  <p className="text-xs mt-1 opacity-70">{inviteResult.failed.join(", ")}</p>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-200 dark:border-white/8 flex items-center justify-between gap-3 shrink-0">
              <p className="text-xs text-slate-400 dark:text-white/30">
                {inviteSelected.size === 0
                  ? `Will send to all ${students.length} students`
                  : `${inviteSelected.size} student${inviteSelected.size !== 1 ? "s" : ""} selected`}
              </p>
              <div className="flex gap-2">
                <button onClick={() => setShowInvite(false)} className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-white/60 hover:bg-slate-100 dark:hover:bg-white/8 transition-colors">
                  Cancel
                </button>
                <button
                  onClick={sendInviteEmails}
                  disabled={inviteSending || students.length === 0}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
                >
                  {inviteSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                  {inviteSending ? "Sending…" : "Send Invites"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════════ ASSIGN BATCH MODAL ════════ */}
      {assigningStudent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#12073a] border border-slate-200 dark:border-white/10 rounded-2xl p-6 w-full max-w-sm space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Assign to Batch
              </h2>
              <button
                onClick={() => setAssigningStudent(null)}
                className="text-slate-400 dark:text-white/40 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-500 dark:text-white/50">
              {assigningStudent.firstName} {assigningStudent.lastName}
              <span className="block text-xs mt-0.5">
                {assigningStudent.email}
              </span>
            </p>
            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wider block mb-1.5">
                Batch
              </label>
              <select
                value={assignBatchId}
                onChange={(e) => setAssignBatchId(e.target.value)}
                className="w-full appearance-none bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500"
              >
                <option value="">— Remove from batch —</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setAssigningStudent(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-white/8 text-slate-700 dark:text-white text-sm font-semibold hover:bg-slate-200 dark:hover:bg-white/12 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={assignBatch}
                disabled={assignSaving}
                className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
              >
                {assignSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}{" "}
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════ NEW / EDIT BATCH MODAL — now with supervisor dropdown ════════ */}
      {showBatchForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#12073a] border border-slate-200 dark:border-white/10 rounded-2xl p-6 w-full max-w-sm space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {editingBatch ? "Edit Batch" : "New Batch"}
              </h2>
              <button
                onClick={() => setShowBatchForm(false)}
                className="text-slate-400 dark:text-white/40 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                value={batchName}
                onChange={(e) => setBatchName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveBatch()}
                placeholder="Batch name (e.g. Cohort 2025)"
                className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white text-sm placeholder:text-slate-400 dark:placeholder:text-white/30 focus:outline-none focus:border-violet-500"
              />
              <textarea
                value={batchDesc}
                onChange={(e) => setBatchDesc(e.target.value)}
                placeholder="Description (optional)"
                rows={2}
                className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white text-sm placeholder:text-slate-400 dark:placeholder:text-white/30 focus:outline-none focus:border-violet-500 resize-none"
              />
              {/* ── Supervisor dropdown ── */}
              <SupervisorSelect value={batchSupId} onChange={setBatchSupId} />
            </div>

            {/* Preview of selected supervisor */}
            {batchSupId && (
              <div className="flex items-center gap-2 px-3 py-2 bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 rounded-xl">
                <UserCheck className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                <span className="text-xs text-violet-700 dark:text-violet-300 font-medium">
                  {supervisors.find((s) => s.id === batchSupId)?.firstName}{" "}
                  {supervisors.find((s) => s.id === batchSupId)?.lastName} will
                  be assigned as supervisor
                </span>
              </div>
            )}

            <button
              onClick={saveBatch}
              disabled={batchSaving || !batchName.trim()}
              className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {batchSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              {editingBatch ? "Save Changes" : "Create Batch"}
            </button>
          </div>
        </div>
      )}

      {/* ════════ BULK UPLOAD MODAL — now with supervisor dropdown ════════ */}
      {showUpload && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#12073a] border border-slate-200 dark:border-white/10 rounded-2xl p-6 w-full max-w-lg space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Bulk Upload Students
              </h2>
              <button
                onClick={() => setShowUpload(false)}
                className="text-slate-400 dark:text-white/40 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Upload type tabs */}
            <div className="flex gap-1 bg-slate-100 dark:bg-white/5 rounded-xl p-1">
              {(["excel", "json"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setUploadTab(tab)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-colors ${uploadTab === tab ? "bg-violet-600 text-white shadow" : "text-slate-500 dark:text-white/40 hover:text-slate-800 dark:hover:text-white"}`}
                >
                  {tab === "excel" ? (
                    <FileSpreadsheet className="w-4 h-4" />
                  ) : (
                    <Code2 className="w-4 h-4" />
                  )}
                  {tab === "excel" ? "Excel / CSV" : "JSON"}
                </button>
              ))}
            </div>

            {/* Batch selector */}
            <div>
              <label className="text-xs text-slate-500 dark:text-white/40 font-semibold uppercase tracking-wider mb-1.5 block">
                Assign to batch{" "}
                <span className="text-slate-400 dark:text-white/25 font-normal normal-case">
                  (optional)
                </span>
              </label>
              <div className="flex gap-2">
                <select
                  value={uploadBatch}
                  onChange={(e) => {
                    setUploadBatch(e.target.value);
                    setUploadSupId("");
                  }}
                  className="w-full appearance-non bg-white dark:bg-[#1b1138] border border-slate-300 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-violet-500transition-colors"
                >
                  <option
                    value=""
                    className="bg-white text-slate-900 dark:bg-[#1b1138] dark:text-white"
                  >
                    — No batch —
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
                <button
                  onClick={() => setShowInlineBatch(!showInlineBatch)}
                  className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-white/8 hover:bg-slate-200 dark:hover:bg-white/12 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white/60 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" /> New
                </button>
              </div>

              {/* Inline batch create — now with supervisor */}
              {showInlineBatch && (
                <div className="mt-2 p-3 bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 rounded-xl space-y-2">
                  <div className="flex gap-2">
                    <input
                      value={inlineBatchName}
                      onChange={(e) => setInlineBatchName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveInlineBatch()}
                      placeholder="New batch name…"
                      className="flex-1 bg-white dark:bg-white/10 border border-violet-200 dark:border-violet-500/30 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/30 focus:outline-none focus:border-violet-500"
                    />
                    <button
                      onClick={saveInlineBatch}
                      disabled={inlineBatchSaving || !inlineBatchName.trim()}
                      className="px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center gap-1"
                    >
                      {inlineBatchSaving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}{" "}
                      Create
                    </button>
                    <button
                      onClick={() => {
                        setShowInlineBatch(false);
                        setInlineBatchName("");
                        setInlineBatchSupId("");
                      }}
                      className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {/* Supervisor for new inline batch */}
                  <SupervisorSelect
                    value={inlineBatchSupId}
                    onChange={setInlineBatchSupId}
                    label="Assign Supervisor to this Batch"
                  />
                </div>
              )}
            </div>

            {/* Supervisor for selected existing batch */}
            {uploadBatch && (
              <SupervisorSelect
                value={uploadSupId}
                onChange={setUploadSupId}
                label="Assign Supervisor to Batch"
              />
            )}

            {/* File / JSON input */}
            {uploadTab === "excel" ? (
              <div>
                <label className="text-xs text-slate-500 dark:text-white/40 font-semibold uppercase tracking-wider mb-1.5 block">
                  Excel file (.xlsx, .xls, .csv)
                </label>
                <div
                  onClick={() => fileRef.current?.click()}
                  className="w-full border-2 border-dashed border-slate-200 dark:border-white/15 rounded-xl p-8 text-center cursor-pointer hover:border-violet-400 transition-colors"
                >
                  {uploadFile ? (
                    <div>
                      <p className="text-slate-800 dark:text-white text-sm font-medium">
                        {uploadFile.name}
                      </p>
                      <p className="text-slate-400 dark:text-white/30 text-xs mt-1">
                        Click to change
                      </p>
                    </div>
                  ) : (
                    <>
                      <FileSpreadsheet className="w-8 h-8 text-slate-300 dark:text-white/20 mx-auto mb-2" />
                      <p className="text-slate-500 dark:text-white/40 text-sm">
                        Click to select file
                      </p>
                      <p className="text-slate-400 dark:text-white/20 text-xs mt-1">
                        Columns: firstName, lastName, email
                      </p>
                    </>
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                />
              </div>
            ) : (
              <div>
                <label className="text-xs text-slate-500 dark:text-white/40 font-semibold uppercase tracking-wider mb-1.5 block">
                  Paste JSON array
                </label>
                <textarea
                  value={jsonText}
                  onChange={(e) => setJsonText(e.target.value)}
                  rows={5}
                  placeholder={
                    '[\n  { "firstName": "Jane", "lastName": "Doe", "email": "jane@example.com" }\n]'
                  }
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-slate-900 dark:text-white text-xs font-mono placeholder:text-slate-400 dark:placeholder:text-white/20 focus:outline-none focus:border-violet-500 resize-none"
                />
              </div>
            )}

            {uploadError && (
              <div className="flex items-start gap-2 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3 text-red-600 dark:text-red-300 text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                {uploadError}
              </div>
            )}
            {uploadResult && (
              <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl px-4 py-3 space-y-1 text-sm">
                <p className="text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Upload complete
                </p>
                <p className="text-slate-600 dark:text-white/60">
                  {uploadResult.created.length} created ·{" "}
                  {uploadResult.skipped.length} skipped
                </p>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={uploading}
              className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              {uploading ? "Uploading…" : "Upload Students"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
