"use client";
import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Shield, Eye, EyeOff, Check, Loader2, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";

const REDIRECT_DELAY = 3;

function StudentAcceptInviteContent() {
  const searchParams = useSearchParams();
  const router       = useRouter();
  const token        = searchParams.get("token");

  const [step, setStep]         = useState<"loading" | "form" | "success" | "invalid">("loading");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [showPw, setShowPw]     = useState(false);
  const [showCf, setShowCf]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [countdown, setCountdown] = useState(REDIRECT_DELAY);

  useEffect(() => {
    if (!token) { setStep("invalid"); return; }
    setTimeout(() => setStep("form"), 500);
  }, [token]);

  // Countdown after success
  useEffect(() => {
    if (step !== "success") return;
    if (countdown <= 0) { router.push("/dashboard/student"); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [step, countdown]);

  const strength = (() => {
    if (!password.length) return 0;
    let s = 0;
    if (password.length >= 8) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    return s;
  })();
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][strength];
  const strengthColor = ["", "bg-red-500", "bg-amber-500", "bg-blue-500", "bg-emerald-500"][strength];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setSubmitting(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/students/accept-invite`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ token, password }),
        }
      );
      const data = await res.json();
      if (!res.ok) { setError(data.message ?? "Something went wrong."); return; }
      setStep("success");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  // ── Loading ────────────────────────────────────────────────────────────────
  if (step === "loading") return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d0523]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-lg animate-pulse">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
        <p className="text-white/40 text-sm">Verifying your invite…</p>
      </div>
    </div>
  );

  // ── Invalid ────────────────────────────────────────────────────────────────
  if (step === "invalid") return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d0523] p-4">
      <div className="bg-[#12073a] border border-white/10 rounded-2xl p-8 w-full max-w-sm text-center space-y-4 shadow-xl">
        <div className="w-14 h-14 rounded-2xl bg-red-500/15 flex items-center justify-center mx-auto">
          <AlertCircle className="w-7 h-7 text-red-400" />
        </div>
        <h1 className="text-lg font-bold text-white">Invalid Invite Link</h1>
        <p className="text-sm text-white/40 leading-relaxed">
          This link is missing, expired, or has already been used. Contact your organisation admin to resend the invite.
        </p>
        <button onClick={() => router.push("/login")}
          className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2">
          Go to Login <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  // ── Success ────────────────────────────────────────────────────────────────
  if (step === "success") return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d0523] p-4">
      <div className="relative w-full max-w-sm">
        <div className="bg-[#12073a] border border-white/10 rounded-3xl p-8 shadow-2xl text-center space-y-6">
          <div className="relative w-24 h-24 mx-auto">
            <div className="w-24 h-24 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-400" />
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-emerald-400/20 animate-ping" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-white">You're all set! 🎉</h1>
            <p className="text-sm text-white/50 leading-relaxed">
              Your account is activated. Taking you to your dashboard now.
            </p>
          </div>
          <div className="bg-white/4 border border-white/8 rounded-2xl p-4 text-left space-y-2.5">
            {[
              { icon: "📚", text: "Read cybersecurity blogs" },
              { icon: "🧠", text: "Take quizzes to test your knowledge" },
              { icon: "💬", text: "Chat with your supervisors" },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <span className="text-base">{icon}</span>
                <p className="text-xs text-white/60">{text}</p>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
              <div className="h-full bg-linear-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-1000"
                style={{ width: `${((REDIRECT_DELAY - countdown) / REDIRECT_DELAY) * 100}%` }} />
            </div>
            <p className="text-xs text-white/30">Redirecting to dashboard in {countdown}s…</p>
          </div>
          <button onClick={() => router.push("/dashboard/student")}
            className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2">
            Go to Dashboard <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center justify-center gap-2 mt-4 opacity-30">
          <div className="w-5 h-5 rounded bg-linear-to-br from-violet-500 to-purple-700 flex items-center justify-center">
            <Shield className="w-3 h-3 text-white" />
          </div>
          <span className="text-xs font-semibold text-white">SafeNet</span>
        </div>
      </div>
    </div>
  );

  // ── Form ───────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d0523] p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-900/30 mx-auto">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Activate Your Account</h1>
            <p className="text-sm text-white/40 mt-1 leading-relaxed">
              You've been invited to <span className="font-semibold text-violet-400">SafeNet</span>. Set a password to get started.
            </p>
          </div>
        </div>

        <div className="bg-[#12073a] border border-white/10 rounded-2xl p-6 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Password */}
            <div>
              <label className="text-xs font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Password</label>
              <div className="relative">
                <input type={showPw ? "text" : "password"} value={password}
                  onChange={e => setPassword(e.target.value)} placeholder="Min. 8 characters" required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 pr-10 text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-violet-500" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[1,2,3,4].map(i => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength ? strengthColor : "bg-white/10"}`} />
                    ))}
                  </div>
                  <p className={`text-xs font-medium ${strength <= 1 ? "text-red-400" : strength === 2 ? "text-amber-400" : strength === 3 ? "text-blue-400" : "text-emerald-400"}`}>
                    {strengthLabel}
                  </p>
                </div>
              )}
            </div>

            {/* Confirm */}
            <div>
              <label className="text-xs font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Confirm Password</label>
              <div className="relative">
                <input type={showCf ? "text" : "password"} value={confirm}
                  onChange={e => setConfirm(e.target.value)} placeholder="Repeat your password" required
                  className={`w-full bg-white/5 border rounded-xl px-4 py-2.5 pr-10 text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-violet-500 transition-colors ${
                    confirm.length > 0 && confirm !== password ? "border-red-500/50" :
                    confirm.length > 0 && confirm === password ? "border-emerald-500/50" : "border-white/10"
                  }`} />
                <button type="button" onClick={() => setShowCf(!showCf)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                  {showCf ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                {confirm.length > 0 && confirm === password && (
                  <div className="absolute right-8 top-1/2 -translate-y-1/2">
                    <Check className="w-4 h-4 text-emerald-400" />
                  </div>
                )}
              </div>
            </div>

            {/* Requirements */}
            <div className="space-y-1.5">
              {[
                { label: "At least 8 characters", met: password.length >= 8 },
                { label: "One uppercase letter",  met: /[A-Z]/.test(password) },
                { label: "One number",            met: /[0-9]/.test(password) },
              ].map(({ label, met }) => (
                <div key={label} className={`flex items-center gap-2 text-xs transition-colors ${met ? "text-emerald-400" : "text-white/30"}`}>
                  <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 transition-all ${met ? "bg-emerald-500 border-emerald-500" : "border-white/20"}`}>
                    {met && <Check className="w-2 h-2 text-white" strokeWidth={3} />}
                  </div>
                  {label}
                </div>
              ))}
            </div>

            {error && (
              <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-300 text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {error}
              </div>
            )}

            <button type="submit" disabled={submitting || password.length < 8 || password !== confirm}
              className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2">
              {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Activating…</> : <><Check className="w-4 h-4" /> Activate Account</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function StudentAcceptInvitePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0d0523]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-lg animate-pulse">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
          </div>
        </div>
      }
    >
      <StudentAcceptInviteContent />
    </Suspense>
  );
}
