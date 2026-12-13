"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, Suspense } from "react";
import {
  Check,
  Lock,
  Zap,
  Shield,
  Crown,
  Sparkles,
  ChevronRight,
  CreditCard,
} from "lucide-react";

const FREE_FEATURES = [
  "Add & manage quizzes",
  "Publish blogs & tips",
  "Manage students",
  "Basic dashboard",
];
const PRO_FEATURES = [...FREE_FEATURES, "Analytics", "Reports"];
const LOCKED_FEATURES = ["Analytics", "Reports"];

function SubscriptionPlansContent() {
  const params = useSearchParams();
  const router = useRouter();
  const orgId = params.get("orgId");
  const email = params.get("email");
  const name = params.get("name");
  const [isLoading, setIsLoading] = useState(false);

  const handleFreePlan = () => {
    sessionStorage.removeItem("pendingCheckoutUrl");
    router.push("/dashboard/organization");
  };

  const handleProPlan = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/organization/checkout/public`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ organizationId: orgId }),
        },
      );
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        console.error("No checkout URL returned:", data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0523] flex flex-col items-center justify-center p-6">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="flex items-center justify-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-900/40">
            <Shield className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="text-[17px] font-bold tracking-tight text-violet-200">
            SafeNet
          </span>
        </div>
        <h1 className="text-[32px] font-bold text-white mb-2 tracking-tight">
          Choose Your Plan
        </h1>
        <p className="text-[14px] text-white/40">
          Start free, upgrade anytime. No hidden fees.
        </p>
      </div>

      {/* Cards */}
      <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Free card */}
        <div className="relative rounded-2xl border border-white/8 bg-white/3 p-6 flex flex-col">
          <div className="mb-5">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-white/8 border border-white/10 flex items-center justify-center">
                <Shield className="w-4 h-4 text-white/40" />
              </div>
              <h2 className="text-[16px] font-bold text-white">Free</h2>
            </div>
            <p className="text-[28px] font-bold text-white">
              $0{" "}
              <span className="text-[13px] text-white/40 font-normal">
                /month
              </span>
            </p>
            <p className="text-[12px] text-white/30 mt-1">
              Perfect to get started
            </p>
          </div>

          <ul className="space-y-2.5 mb-6 flex-1">
            {FREE_FEATURES.map((f) => (
              <li
                key={f}
                className="flex items-center gap-2.5 text-[13px] text-white/60"
              >
                <span className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 text-emerald-400" />
                </span>
                {f}
              </li>
            ))}
            {LOCKED_FEATURES.map((f) => (
              <li
                key={f}
                className="flex items-center gap-2.5 text-[13px] text-white/25"
              >
                <span className="w-4 h-4 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                  <Lock className="w-2.5 h-2.5 text-white/20" />
                </span>
                <span className="line-through">{f}</span>
              </li>
            ))}
          </ul>

          <button
            onClick={handleFreePlan}
            className="w-full px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white/60 hover:text-white/80 rounded-xl text-[13px] font-semibold transition-all"
          >
            Continue with Free
          </button>
        </div>

        {/* Pro card */}
        <div className="relative rounded-2xl border-2 border-violet-500/50 bg-gradient-to-br from-violet-900/30 to-purple-900/20 p-6 flex flex-col overflow-hidden">
          {/* Diamond decorations */}
          <div className="absolute -right-3 -top-3 w-16 h-16 bg-violet-500/10 rotate-45 rounded-md pointer-events-none" />
          <div className="absolute -right-1 -top-1 w-8 h-8 bg-violet-500/15 rotate-45 rounded-sm pointer-events-none" />

          {/* Recommended badge */}
          <span className="absolute top-4 right-4 text-[10px] font-bold text-violet-300 bg-violet-500/20 border border-violet-500/30 px-2.5 py-1 rounded-full z-10">
            RECOMMENDED
          </span>

          <div className="mb-5 relative z-10">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
                <Crown className="w-4 h-4 text-violet-300" />
              </div>
              <h2 className="text-[16px] font-bold text-white">Pro</h2>
              <span className="flex items-center gap-1 text-[10px] text-violet-300 bg-violet-500/10 px-2 py-0.5 rounded-full font-semibold">
                <Sparkles className="w-2.5 h-2.5" /> Most Popular
              </span>
            </div>
            <p className="text-[28px] font-bold text-white">
              $29{" "}
              <span className="text-[13px] text-white/40 font-normal">
                /month
              </span>
            </p>
            <p className="text-[12px] text-white/30 mt-1">
              Full access to all features
            </p>
          </div>

          <ul className="space-y-2.5 mb-6 flex-1 relative z-10">
            {PRO_FEATURES.map((f) => (
              <li
                key={f}
                className="flex items-center gap-2.5 text-[13px] text-white/70"
              >
                <span className="w-4 h-4 rounded-full bg-violet-500/25 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 text-violet-300" />
                </span>
                {f}
              </li>
            ))}
          </ul>

          <button
            onClick={handleProPlan}
            disabled={isLoading}
            className="relative z-10 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white px-4 py-2.5 rounded-xl text-[13px] font-bold transition-all shadow-lg shadow-violet-900/40 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Zap className="w-4 h-4 animate-pulse" />
                Redirecting to Stripe...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                Upgrade to Pro
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Footer note */}
      <div className="mt-6 flex flex-col items-center gap-2">
        <p className="flex items-center gap-2 text-[12px] text-white/25">
          <CreditCard className="w-3.5 h-3.5" />
          Payments processed securely via Stripe. Cancel anytime.
        </p>
        <p className="text-[12px] text-white/20">
          You can change your plan anytime from your dashboard
        </p>
      </div>
    </div>
  );
}

export default function SubscriptionPlansPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0d0523] flex items-center justify-center">
          <div className="w-8 h-8 rounded-xl bg-linear-to-br from-violet-500 to-purple-700 animate-pulse" />
        </div>
      }
    >
      <SubscriptionPlansContent />
    </Suspense>
  );
}
