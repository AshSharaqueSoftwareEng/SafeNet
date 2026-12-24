"use client";
import React, { useState, useEffect, useRef } from "react";
import { logout } from "@/lib/logout";
import { createPortal } from "react-dom";
import {
  LogOut,
  Edit3,
  Trash2,
  X,
  Building2,
  Mail,
  Phone,
  Globe,
  Calendar,
  ChevronRight,
  Shield,
  AlertTriangle,
  Check,
  Loader2,
  ExternalLink,
  Layers,
} from "lucide-react";
import api from "../../lib/api";
import { useRouter } from "next/navigation";

// ─── Types ────────────────────────────────────────────────────────────────────
interface OrgProfile {
  id: string;
  organizationName: string;
  email: string;
  username: string;
  organizationType: string;
  contactNumber: string;
  website?: string | null;
  name?: string | null;
  theme?: string | null;
  phone?: string | null;
  foundedDate?: string | null;
  joinedDate?: string | null;
  status: "Active" | "Inactive";
  details?: string | null;
  coreFocus1?: string | null;
  coreFocus2?: string | null;
  coreFocus3?: string | null;
}

interface ProfilePanelProps {
  orgId: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function gradientFromName(name: string): string {
  const gradients = [
    "from-violet-500 to-purple-700",
    "from-blue-500 to-indigo-700",
    "from-emerald-500 to-teal-700",
    "from-rose-500 to-pink-700",
    "from-amber-500 to-orange-700",
  ];
  const idx = name.charCodeAt(0) % gradients.length;
  return gradients[idx];
}

// ─── Fixed Edit Modal (Portal Center Overlay) ─────────────────────────────────
function EditModal({
  profile,
  onClose,
  onSaved,
}: {
  profile: OrgProfile;
  onClose: () => void;
  onSaved: (updated: OrgProfile) => void;
}) {
  const [form, setForm] = useState({
    organizationName: profile.organizationName,
    organizationType: profile.organizationType,
    contactNumber: profile.contactNumber,
    website: profile.website ?? "",
    details: profile.details ?? "",
    coreFocus1: profile.coreFocus1 ?? "",
    coreFocus2: profile.coreFocus2 ?? "",
    coreFocus3: profile.coreFocus3 ?? "",
    foundedDate: profile.foundedDate ?? "",
    theme: profile.theme ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const field = (
    key: keyof typeof form,
    label: string,
    opts?: { placeholder?: string; type?: string; multiline?: boolean },
  ) => (
    <div className="space-y-1.5 text-left" onClick={(e) => e.stopPropagation()}>
      <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-400 dark:text-white/40">
        {label}
      </label>
      {opts?.multiline ? (
        <textarea
          value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          rows={3}
          placeholder={opts.placeholder}
          className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-[13px] text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20 focus:outline-none focus:border-violet-500 focus:bg-white dark:focus:bg-[#0f082a] transition-all resize-none"
        />
      ) : (
        <input
          type={opts?.type ?? "text"}
          value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          placeholder={opts?.placeholder}
          className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-[13px] text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20 focus:outline-none focus:border-violet-500 focus:bg-white dark:focus:bg-[#0f082a] transition-all"
        />
      )}
    </div>
  );

  const handleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setSaving(true);
    setError(null);
    try {
      const res = await api.put<{ success: boolean; data: OrgProfile }>(
        `/organization/${profile.id}/profile`,
        form,
      );
      if (res.data.success) {
        onSaved(res.data.data);
        onClose();
      } else {
        setError("Failed to save changes.");
      }
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity" />
      <div
        className="relative w-full max-w-lg bg-white dark:bg-[#130b35] border border-slate-200 dark:border-white/15 rounded-2xl shadow-2xl overflow-hidden transform transition-all my-8 animate-[scaleIn_0.2s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-500/10 flex items-center justify-center">
              <Edit3 className="w-4 h-4 text-violet-400" />
            </div>
            <div className="text-left">
              <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">
                Edit Profile
              </h2>
              <p className="text-[11px] text-slate-400 dark:text-white/40">
                Update organization branding and metrics
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto custom-scrollbar">
          {error && (
            <div className="flex items-center gap-2.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3">
              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
              <p className="text-[12px] text-red-600 dark:text-red-400">
                {error}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field("organizationName", "Organization Name", {
              placeholder: "Acme Corp",
            })}
            {field("organizationType", "Type", {
              placeholder: "e.g. Remote, Onsite",
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field("contactNumber", "Contact Number", {
              placeholder: "+1 (555) 000-0000",
            })}
            {field("foundedDate", "Founded Date", { type: "date" })}
          </div>

          {field("website", "Website URL", {
            placeholder: "https://yourorg.com",
            type: "url",
          })}
          {field("theme", "Industry Focus / Theme", {
            placeholder: "Cybersecurity, Infrastructure...",
          })}

          <div className="grid grid-cols-3 gap-3">
            {field("coreFocus1", "Focus 1", { placeholder: "Network" })}
            {field("coreFocus2", "Focus 2", { placeholder: "Identity" })}
            {field("coreFocus3", "Focus 3", { placeholder: "Cloud" })}
          </div>

          {field("details", "About & Description", {
            placeholder: "Write a short summary...",
            multiline: true,
          })}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-white/10 bg-slate-50 dark:bg-white/2">
          <button
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 rounded-xl text-[13px] font-medium text-slate-500 dark:text-white/40 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-50 hover:to-purple-500 disabled:opacity-50 text-white rounded-xl text-[13px] font-semibold transition-all shadow-lg shadow-violet-900/20"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            {saving ? "Saving Changes…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// ─── Fixed Delete Modal (With Error Feedback & Flexible String Match) ──────────
function DeleteModal({
  orgName,
  onClose,
  onConfirm,
  deleting,
  error,
}: {
  orgName: string;
  onClose: () => void;
  onConfirm: () => void;
  deleting: boolean;
  error: string | null;
}) {
  const [typed, setTyped] = useState("");
  const [mounted, setMounted] = useState(false);

  // Robust validation matching: removes flanking whitespace spaces and ignores uppercase/lowercase discrepancies
  const confirmed = typed.trim().toLowerCase() === orgName.trim().toLowerCase();

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity" />
      <div
        className="relative w-full max-w-md bg-white dark:bg-[#130b35] border border-slate-200 dark:border-white/15 rounded-2xl shadow-2xl overflow-hidden transform transition-all animate-[scaleIn_0.2s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6 text-red-500" />
          </div>

          <div className="text-center space-y-2">
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
              Delete Organization
            </h2>
            <p className="text-[13px] text-slate-500 dark:text-white/50 leading-relaxed">
              This action is{" "}
              <strong className="text-red-500 font-semibold">
                irreversible
              </strong>
              . All tracking dashboards, records, and databases will be wiped
              from history.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-2.5">
              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
              <p className="text-[12px] text-red-600 dark:text-red-400 text-left">
                {error}
              </p>
            </div>
          )}

          <div className="bg-slate-50 dark:bg-white/4 border border-slate-200 dark:border-white/10 rounded-xl p-4 space-y-2 text-left">
            <p className="text-[12px] text-slate-500 dark:text-white/40">
              Type{" "}
              <span className="font-mono font-bold text-slate-800 dark:text-white/90 select-all">
                {orgName}
              </span>{" "}
              down below to proceed:
            </p>
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder={orgName}
              className="w-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 text-[13px] text-slate-800 dark:text-white font-mono focus:outline-none focus:border-red-500/50 transition-all"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={deleting}
              className="flex-1 py-2.5 rounded-xl text-[13px] font-medium border border-slate-200 dark:border-white/10 text-slate-500 dark:text-white/40 hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onConfirm();
              }}
              disabled={!confirmed || deleting}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-semibold bg-red-600 hover:bg-red-500 disabled:opacity-30 disabled:cursor-not-allowed text-white transition-all shadow-lg shadow-red-900/20"
            >
              {deleting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
              {deleting ? "Wiping Data…" : "Delete Forever"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// ─── Main Sidebar Footer Panel Component ──────────────────────────────────────
export default function ProfilePanel({ orgId }: ProfilePanelProps) {
  const router = useRouter();
  const [profile, setProfile] = useState<OrgProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!orgId) return;
    api
      .get<{ success: boolean; data: OrgProfile }>(
        `/organization/${orgId}/profile`,
      )
      .then((res) => {
        if (res.data.success) setProfile(res.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [orgId]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setPanelOpen(false);
      }
    };
    if (panelOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [panelOpen]);

  const handleLogout = () => logout();

  const handleDelete = async () => {
    if (!profile) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.delete(`/organization/${profile.id}`);

      // Clear cookies and route out
      document.cookie.split(";").forEach((c) => {
        const name = c.trim().split("=")[0];
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
      });
      router.push("/sign-in");
    } catch (err: any) {
      setDeleting(false);
      setDeleteError(
        err?.response?.data?.message ??
          "API Server refused processing request.",
      );
    }
  };

  const displayName =
    profile?.organizationName ?? profile?.name ?? "Organization";
  const initials = getInitials(displayName);
  const gradient = gradientFromName(displayName);

  return (
    <>
      <div ref={panelRef} className="relative">
        <button
          onClick={() => setPanelOpen((v) => !v)}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 group ${
            panelOpen
              ? "bg-violet-500/10 text-violet-700 dark:text-violet-300"
              : "text-slate-500 dark:text-white/40 hover:text-slate-800 dark:hover:text-white/80 hover:bg-slate-100 dark:hover:bg-white/5"
          }`}
        >
          {loading ? (
            <div className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-white/10 animate-pulse shrink-0" />
          ) : (
            <div
              className={`w-7 h-7 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-[10px] font-bold shrink-0 shadow-sm`}
            >
              {initials}
            </div>
          )}

          <div className="flex-1 text-left min-w-0">
            <p className="text-[12px] font-semibold truncate leading-tight">
              {loading ? (
                <span className="inline-block h-2.5 w-20 bg-slate-200 dark:bg-white/10 rounded animate-pulse" />
              ) : (
                displayName
              )}
            </p>
            <p className="text-[10px] text-slate-400 dark:text-white/25 truncate leading-tight">
              {loading ? "" : profile?.email}
            </p>
          </div>

          <ChevronRight
            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${panelOpen ? "rotate-90" : ""}`}
          />
        </button>

        {panelOpen && profile && (
          <div
            className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-[#110a2e] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl z-[100] w-64 overflow-hidden"
            style={{ animation: "slideUp 0.15s ease-out" }}
          >
            <div className="relative p-4 pb-3">
              <div
                className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-[0.03]`}
              />
              <div className="relative flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-xs font-bold shadow-md`}
                >
                  {initials}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <h3 className="text-[13px] font-bold text-slate-900 dark:text-white truncate leading-tight">
                    {profile.organizationName}
                  </h3>
                  <p className="text-[10px] text-slate-400 dark:text-white/35 truncate mt-0.5">
                    @{profile.username}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 mt-2.5">
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full border bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                  {profile.status}
                </span>
                {profile.organizationType && (
                  <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/30 border border-slate-200 dark:border-white/8 capitalize">
                    {profile.organizationType}
                  </span>
                )}
              </div>
            </div>

            <div className="h-px bg-slate-100 dark:bg-white/6" />

            <div className="p-1.5 text-left">
              <button
                onClick={() => {
                  setPanelOpen(false);
                  setShowEdit(true);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[12px] font-medium text-slate-600 dark:text-white/60 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition-all group"
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-400 dark:text-white/30 group-hover:text-violet-400" />
                Edit Profile Settings
              </button>

              <button
                onClick={() => {
                  setPanelOpen(false);
                  setDeleteError(null);
                  setShowDelete(true);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[12px] font-medium text-red-500/80 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Organization
              </button>
            </div>

            <div className="h-px bg-slate-100 dark:bg-white/6" />

            <div className="p-1.5 text-left">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[12px] font-medium text-slate-500 dark:text-white/40 hover:text-slate-800 dark:hover:text-white/80 hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Global Document-body Lightbox rendering portals */}
      {showEdit && profile && (
        <EditModal
          profile={profile}
          onClose={() => setShowEdit(false)}
          onSaved={(updated) => setProfile(updated)}
        />
      )}

      {showDelete && profile && (
        <DeleteModal
          orgName={profile.organizationName}
          onClose={() => setShowDelete(false)}
          onConfirm={handleDelete}
          deleting={deleting}
          error={deleteError}
        />
      )}

      <style jsx global>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.96);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 99px;
        }
      `}</style>
    </>
  );
}
