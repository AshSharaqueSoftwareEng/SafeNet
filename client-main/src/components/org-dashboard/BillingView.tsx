"use client";

import { useState, useEffect } from "react";
import {
  Check,
  Lock,
  Zap,
  AlertTriangle,
  RefreshCw,
  X,
  Shield,
  CreditCard,
  Crown,
  Sparkles,
  ChevronRight,
  Clock,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Subscription {
  plan: "free" | "pro";
  status: "active" | "canceling" | "inactive";
  expiresAt?: string;
}

interface BillingViewProps {
  orgId: string;
}

// ─── Feature Row ─────────────────────────────────────────────────────────────
function FeatureRow({
  label,
  free,
  pro,
}: {
  label: string;
  free: boolean;
  pro: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-white/5 last:border-0">
      <span className="text-[13px] text-slate-600 dark:text-white/60 flex-1">
        {label}
      </span>
      <div className="flex">
        <span className={`w-14 flex items-center justify-center`}>
          <span
            className={`w-5 h-5 rounded-full flex items-center justify-center ${
              free ? "bg-emerald-500/20" : "bg-slate-100 dark:bg-white/5"
            }`}
          >
            {free ? (
              <Check className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
            ) : (
              <X className="w-3 h-3 text-slate-300 dark:text-white/20" />
            )}
          </span>
        </span>
        <span className="w-14 flex items-center justify-center">
          <span className="w-5 h-5 rounded-full flex items-center justify-center bg-violet-500/20">
            <Check className="w-3 h-3 text-violet-500 dark:text-violet-400" />
          </span>
        </span>
      </div>
    </div>
  );
}

// ─── Cancel Modal ─────────────────────────────────────────────────────────────
function CancelModal({
  sub,
  actionLoad,
  onCancel,
  onClose,
}: {
  sub: Subscription;
  actionLoad: boolean;
  onCancel: () => void;
  onClose: () => void;
}) {
  const expiryDate = sub?.expiresAt
    ? new Date(sub.expiresAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "the end of your billing period";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 dark:bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-md bg-white dark:bg-[#130a2e] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Red accent top bar */}
        <div className="h-1 w-full bg-gradient-to-r from-red-600 via-red-400 to-red-600" />

        <div className="p-6">
          <div className="flex items-start gap-4 mb-5">
            <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/20 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5 text-red-500 dark:text-red-400" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-slate-900 dark:text-white mb-1">
                Cancel Pro Plan?
              </h3>
              <p className="text-[13px] text-slate-500 dark:text-white/50 leading-relaxed">
                You'll keep full Pro access until{" "}
                <span className="text-slate-800 dark:text-white/80 font-semibold">
                  {expiryDate}
                </span>
                . After that, Analytics and Reports will be locked.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-white/4 border border-slate-200 dark:border-white/8 rounded-xl p-4 mb-5 space-y-2">
            {[
              "Analytics dashboard",
              "Reports & exports",
              "Advanced insights",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2.5 text-[12px] text-slate-400 dark:text-white/40"
              >
                <Lock className="w-3.5 h-3.5 text-slate-300 dark:text-white/20" />
                <span className="line-through">{item}</span>
                <span className="ml-auto text-[10px] text-red-400/70 font-medium">
                  will be locked
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              onClick={onCancel}
              disabled={actionLoad}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 dark:bg-red-500/15 hover:bg-red-100 dark:hover:bg-red-500/25 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 rounded-xl text-[13px] font-semibold transition-all disabled:opacity-50"
            >
              {actionLoad ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Canceling...
                </>
              ) : (
                "Yes, cancel plan"
              )}
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-violet-50 dark:bg-violet-500/15 hover:bg-violet-100 dark:hover:bg-violet-500/25 border border-violet-200 dark:border-violet-500/30 text-violet-700 dark:text-violet-300 rounded-xl text-[13px] font-semibold transition-all"
            >
              Keep Pro
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={`rounded-2xl animate-pulse bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/8 ${className}`}
    />
  );
}

// ─── BillingView Component ────────────────────────────────────────────────────
export default function BillingView({ orgId }: BillingViewProps) {
  const [sub, setSub] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoad, setActionLoad] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const fetchStatus = async (id: string) => {
    if (!id) return;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/organization/${id}/subscription`,
        { credentials: "include" },
      );
      const data = await res.json();
      setSub(data.data);
    } catch (err) {
      console.error("Failed to fetch subscription:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orgId) fetchStatus(orgId);
  }, [orgId]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("subscription") === "success" && orgId) {
      const timer = setTimeout(() => fetchStatus(orgId), 2000);
      return () => clearTimeout(timer);
    }
  }, [orgId]);

  const handleUpgrade = async () => {
    setActionLoad(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/organization/${orgId}/subscription/checkout`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        },
      );
      const data = await res.json();
      if (data.data?.url) window.location.href = data.data.url;
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoad(false);
    }
  };

  const handleCancel = async () => {
    setActionLoad(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/organization/${orgId}/subscription/cancel`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ organizationId: orgId }),
        },
      );
      if (!res.ok) throw new Error("Cancel failed");
      setShowCancelModal(false);
      await fetchStatus(orgId);
    } catch (err) {
      console.error("Cancel error:", err);
    } finally {
      setActionLoad(false);
    }
  };

  const handleReactivate = async () => {
    setActionLoad(true);
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/organization/${orgId}/subscription/reactivate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ organizationId: orgId }),
        },
      );
      await fetchStatus(orgId);
    } finally {
      setActionLoad(false);
    }
  };

  const isPro = sub?.plan === "pro" && sub?.status === "active";
  const isCanceling = sub?.status === "canceling";

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <>
      <div className="p-6 lg:p-8 max-w-5xl mx-auto w-full space-y-6">
        {loading ? (
          <div className="space-y-4">
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-56" />
            <SkeletonBlock className="h-48" />
          </div>
        ) : (
          <>
            {/* ── Current plan banner ── */}
            <div
              className={`relative overflow-hidden rounded-2xl border ${
                isPro
                  ? "bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/40 dark:to-purple-900/30 border-violet-200 dark:border-violet-500/30"
                  : isCanceling
                    ? "bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/10 border-amber-200 dark:border-amber-500/20"
                    : "bg-slate-50 dark:bg-white/4 border-slate-200 dark:border-white/8"
              }`}
            >
              {/* Decorative diamond shapes */}
              <div className="absolute right-6 top-1/2 -translate-y-1/2 flex gap-3 opacity-10 pointer-events-none">
                {[32, 22, 14].map((size, i) => (
                  <div
                    key={i}
                    style={{ width: size, height: size }}
                    className="bg-violet-400 rotate-45 rounded-sm"
                  />
                ))}
              </div>

              <div className="relative p-6 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                      isPro
                        ? "bg-violet-100 dark:bg-violet-500/20 border border-violet-200 dark:border-violet-500/30"
                        : "bg-slate-100 dark:bg-white/8 border border-slate-200 dark:border-white/10"
                    }`}
                  >
                    {isPro ? (
                      <Crown className="w-6 h-6 text-violet-600 dark:text-violet-300" />
                    ) : (
                      <Shield className="w-6 h-6 text-slate-400 dark:text-white/30" />
                    )}
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400 dark:text-white/40 font-semibold uppercase tracking-wider mb-0.5">
                      Current Plan
                    </p>
                    <p className="text-[20px] font-bold text-slate-900 dark:text-white">
                      {isPro ? "Pro" : isCanceling ? "Pro (canceling)" : "Free"}
                    </p>
                    {isCanceling && (
                      <div className="flex items-center gap-1.5 mt-1">
                        <Clock className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                        <p className="text-[12px] text-amber-600 dark:text-amber-400 font-medium">
                          Access ends{" "}
                          {new Date(sub!.expiresAt!).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            },
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[28px] font-bold text-slate-900 dark:text-white">
                    {isPro || isCanceling ? "$29" : "$0"}
                    <span className="text-[14px] text-slate-400 dark:text-white/40 font-normal">
                      {" "}
                      /month
                    </span>
                  </p>
                  {(isPro || isCanceling) && (
                    <p className="text-[11px] text-slate-400 dark:text-white/30 mt-0.5">
                      billed monthly
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* ── Plan comparison cards ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Free card */}
              <div
                className={`relative rounded-2xl border p-6 transition-all ${
                  !isPro && !isCanceling
                    ? "bg-white dark:bg-white/6 border-violet-300 dark:border-violet-500/40 shadow-sm"
                    : "bg-slate-50 dark:bg-white/3 border-slate-200 dark:border-white/6 opacity-60"
                }`}
              >
                {!isPro && !isCanceling && (
                  <span className="absolute top-4 right-4 text-[10px] font-bold text-violet-700 dark:text-violet-300 bg-violet-100 dark:bg-violet-500/20 border border-violet-200 dark:border-violet-500/30 px-2.5 py-1 rounded-full">
                    CURRENT
                  </span>
                )}
                <div className="mb-5">
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/8 border border-slate-200 dark:border-white/10 flex items-center justify-center">
                      <Shield className="w-4 h-4 text-slate-400 dark:text-white/40" />
                    </div>
                    <h3 className="text-[16px] font-bold text-slate-900 dark:text-white">
                      Free
                    </h3>
                  </div>
                  <p className="text-[24px] font-bold text-slate-900 dark:text-white">
                    $0{" "}
                    <span className="text-[13px] text-slate-400 dark:text-white/40 font-normal">
                      /month
                    </span>
                  </p>
                </div>
                <ul className="space-y-2.5">
                  {["Quizzes", "Blogs & Tips", "Student Management"].map(
                    (f) => (
                      <li
                        key={f}
                        className="flex items-center gap-2.5 text-[13px] text-slate-600 dark:text-white/60"
                      >
                        <span className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                        </span>
                        {f}
                      </li>
                    ),
                  )}
                  {["Analytics", "Reports"].map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2.5 text-[13px] text-slate-300 dark:text-white/25"
                    >
                      <span className="w-4 h-4 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center shrink-0">
                        <Lock className="w-2.5 h-2.5 text-slate-300 dark:text-white/20" />
                      </span>
                      <span className="line-through">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Pro card */}
              <div
                className={`relative rounded-2xl border-2 p-6 overflow-hidden transition-all ${
                  isPro || isCanceling
                    ? "bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-900/30 dark:to-purple-900/20 border-violet-300 dark:border-violet-500/50 shadow-sm shadow-violet-100 dark:shadow-none"
                    : "bg-white dark:bg-white/3 border-violet-200 dark:border-violet-500/30"
                }`}
              >
                {/* Diamond decorations */}
                <div className="absolute -right-3 -top-3 w-16 h-16 bg-violet-500/10 rotate-45 rounded-md" />
                <div className="absolute -right-1 -top-1 w-8 h-8 bg-violet-500/15 rotate-45 rounded-sm" />

                {(isPro || isCanceling) && (
                  <span className="absolute top-4 right-4 text-[10px] font-bold text-violet-700 dark:text-violet-300 bg-violet-100 dark:bg-violet-500/20 border border-violet-200 dark:border-violet-500/30 px-2.5 py-1 rounded-full z-10">
                    {isCanceling ? "CANCELING" : "CURRENT"}
                  </span>
                )}

                <div className="mb-5 relative z-10">
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-500/20 border border-violet-200 dark:border-violet-500/30 flex items-center justify-center">
                      <Crown className="w-4 h-4 text-violet-600 dark:text-violet-300" />
                    </div>
                    <h3 className="text-[16px] font-bold text-slate-900 dark:text-white">
                      Pro
                    </h3>
                    <span className="flex items-center gap-1 text-[10px] text-violet-700 dark:text-violet-300 bg-violet-100 dark:bg-violet-500/10 px-2 py-0.5 rounded-full font-semibold">
                      <Sparkles className="w-2.5 h-2.5" /> Most Popular
                    </span>
                  </div>
                  <p className="text-[24px] font-bold text-slate-900 dark:text-white">
                    $29{" "}
                    <span className="text-[13px] text-slate-400 dark:text-white/40 font-normal">
                      /month
                    </span>
                  </p>
                </div>

                <ul className="space-y-2.5 relative z-10">
                  {[
                    "Quizzes",
                    "Blogs & Tips",
                    "Student Management",
                    "Analytics",
                    "Reports",
                  ].map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2.5 text-[13px] text-slate-700 dark:text-white/70"
                    >
                      <span className="w-4 h-4 rounded-full bg-violet-100 dark:bg-violet-500/25 flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5 text-violet-600 dark:text-violet-300" />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* ── Feature breakdown ── */}
            <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl overflow-hidden shadow-sm dark:shadow-none">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-white/6 flex items-center">
                <h2 className="text-[13px] font-bold text-slate-500 dark:text-white/70 uppercase tracking-wider flex-1">
                  Features
                </h2>
                <div className="flex text-[11px] font-bold text-slate-400 dark:text-white/30 uppercase tracking-wider">
                  <span className="w-14 text-center">Free</span>
                  <span className="w-14 text-center">Pro</span>
                </div>
              </div>
              <div className="px-5">
                <FeatureRow label="Quizzes" free pro />
                <FeatureRow label="Blogs & Security Tips" free pro />
                <FeatureRow label="Student Management" free pro />
                <FeatureRow label="Threat Activity" free pro />
                <FeatureRow label="Analytics Dashboard" free={false} pro />
                <FeatureRow label="Reports & Exports" free={false} pro />
              </div>
            </div>

            {/* ── Action area ── */}
            <div className="flex flex-wrap items-center gap-3">
              {!isPro && !isCanceling && (
                <button
                  onClick={handleUpgrade}
                  disabled={actionLoad}
                  className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white px-6 py-2.5 rounded-xl text-[13px] font-bold transition-all shadow-lg shadow-violet-200 dark:shadow-violet-900/40 disabled:opacity-50"
                >
                  <Zap className="w-4 h-4" />
                  {actionLoad
                    ? "Redirecting to checkout..."
                    : "Upgrade to Pro — $29/mo"}
                  {!actionLoad && <ChevronRight className="w-4 h-4" />}
                </button>
              )}

              {isPro && !isCanceling && (
                <>
                  <div className="flex items-center gap-2 text-[13px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-4 py-2.5 rounded-xl">
                    <Check className="w-4 h-4" />
                    Pro plan active
                  </div>
                  <button
                    onClick={() => setShowCancelModal(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-transparent hover:bg-red-50 dark:hover:bg-red-500/10 border border-red-200 dark:border-red-500/25 hover:border-red-300 dark:hover:border-red-500/40 text-red-400 hover:text-red-500 dark:text-red-400/70 dark:hover:text-red-400 rounded-xl text-[13px] font-medium transition-all"
                  >
                    Cancel plan
                  </button>
                </>
              )}

              {isCanceling && (
                <>
                  <div className="flex items-center gap-2 text-[13px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-4 py-2.5 rounded-xl">
                    <AlertTriangle className="w-4 h-4" />
                    Cancels{" "}
                    {new Date(sub!.expiresAt!).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                  <button
                    onClick={handleReactivate}
                    disabled={actionLoad}
                    className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white px-5 py-2.5 rounded-xl text-[13px] font-bold transition-all shadow-lg shadow-violet-200 dark:shadow-violet-900/40 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${actionLoad ? "animate-spin" : ""}`}
                    />
                    {actionLoad ? "Processing..." : "Reactivate Pro"}
                  </button>
                </>
              )}
            </div>

            {/* ── Payment note ── */}
            <p className="flex items-center gap-2 text-[12px] text-slate-400 dark:text-white/25">
              <CreditCard className="w-3.5 h-3.5" />
              Payments processed securely via Stripe. Cancel anytime.
            </p>
          </>
        )}
      </div>

      {showCancelModal && sub && (
        <CancelModal
          sub={sub}
          actionLoad={actionLoad}
          onCancel={handleCancel}
          onClose={() => setShowCancelModal(false)}
        />
      )}
    </>
  );
}
