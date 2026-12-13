"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL;

// ─── Step 1 form ──────────────────────────────────────────────────────────────
interface EmailFormData {
  email: string;
}

// ─── Step 3 form ──────────────────────────────────────────────────────────────
interface PasswordFormData {
  newPassword: string;
  confirmPassword: string;
}

interface ResetPasswordFormProps {
  onBackToSignIn: () => void;
}

export function ResetPasswordForm({ onBackToSignIn }: ResetPasswordFormProps) {
  // step: 1 = email, 2 = otp, 3 = new password, 4 = success
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  // Carry email and otp across steps
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [verifiedOtp, setVerifiedOtp] = useState("");

  // OTP input — 6 individual boxes
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const emailForm = useForm<EmailFormData>();
  const passwordForm = useForm<PasswordFormData>();
  const newPassword = passwordForm.watch("newPassword");

  // ─── Step 1: Request OTP ────────────────────────────────────────────────────
  const onRequestOTP = async (data: EmailFormData) => {
    setIsLoading(true);
    setApiError("");
    try {
      const res = await fetch(`${API}/api/user/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Failed to send OTP");
      setVerifiedEmail(data.email);
      setStep(2);
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── OTP box handlers ────────────────────────────────────────────────────────
  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return; // digits only
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(""));
      otpRefs.current[5]?.focus();
    }
    e.preventDefault();
  };

  // ─── Step 2: Verify OTP ─────────────────────────────────────────────────────
  const onVerifyOTP = async () => {
    const otpString = otp.join("");
    if (otpString.length !== 6) {
      setApiError("Please enter the full 6-digit OTP");
      return;
    }
    setIsLoading(true);
    setApiError("");
    try {
      const res = await fetch(`${API}/api/user/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: verifiedEmail, otp: otpString }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Invalid OTP");
      setVerifiedOtp(otpString);
      setStep(3);
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Resend OTP ─────────────────────────────────────────────────────────────
  const onResendOTP = async () => {
    setIsLoading(true);
    setApiError("");
    setOtp(Array(6).fill(""));
    try {
      const res = await fetch(`${API}/api/user/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: verifiedEmail }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Failed to resend OTP");
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Step 3: Reset Password ─────────────────────────────────────────────────
  const onResetPassword = async (data: PasswordFormData) => {
    setIsLoading(true);
    setApiError("");
    try {
      const res = await fetch(`${API}/api/user/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: verifiedEmail,
          otp: verifiedOtp,
          newPassword: data.newPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Reset failed");
      setStep(4);
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Step indicator ──────────────────────────────────────────────────────────
  const StepIndicator = () => (
    <div className="flex items-center justify-center gap-2 mb-2">
      {[1, 2, 3].map((s) => (
        <div
          key={s}
          className={`h-2 rounded-full transition-all duration-300 ${
            step >= s ? "w-8 bg-purple-500" : "w-2 bg-purple-900"
          }`}
        />
      ))}
    </div>
  );

  // ─── Render: Step 4 — Success ────────────────────────────────────────────────
  if (step === 4) {
    return (
      <div className="w-full space-y-6 sm:space-y-8 animate-slide-in-left">
        <div className="text-center space-y-4 animate-fade-in-up">
          <div className="w-20 h-20 mx-auto bg-green-500/20 rounded-full flex items-center justify-center mb-6">
            <div className="text-4xl">✅</div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white">
            Password Reset Successfully!
          </h1>
          <p className="text-sm sm:text-base text-gray-300">
            Your password has been updated. You can now sign in with your new
            password.
          </p>
        </div>
        <Button
          onClick={onBackToSignIn}
          className="w-full h-12 sm:h-14 text-sm sm:text-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold cyber-button"
        >
          Back to Sign In
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 sm:space-y-8 animate-slide-in-left">
      {/* Header */}
      <div className="text-center space-y-2 animate-fade-in-up">
        <StepIndicator />
        <h1 className="text-3xl sm:text-4xl font-bold text-white">
          {step === 1 && "Forgot Password"}
          {step === 2 && "Enter OTP"}
          {step === 3 && "New Password"}
        </h1>
        <p className="text-sm sm:text-base text-gray-300">
          {step === 1 && "Enter your email to receive a 6-digit OTP"}
          {step === 2 && `OTP sent to ${verifiedEmail}`}
          {step === 3 && "Choose a strong new password"}
        </p>
      </div>

      {/* API Error */}
      {apiError && (
        <p className="text-red-400 text-sm text-center bg-red-400/10 rounded-lg px-4 py-2">
          {apiError}
        </p>
      )}

      {/* ── Step 1: Email ── */}
      {step === 1 && (
        <form
          onSubmit={emailForm.handleSubmit(onRequestOTP)}
          className="space-y-4 sm:space-y-6"
        >
          <div className="space-y-2 animate-fade-in-up">
            <div className="relative form-field">
              <Mail className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
              <Input
                {...emailForm.register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^\S+@\S+\.\S+$/,
                    message: "Invalid email",
                  },
                })}
                type="email"
                placeholder="Email address"
                className="pl-10 sm:pl-12 h-12 sm:h-14 text-sm sm:text-base bg-purple-900/50 border-purple-700/50 text-white placeholder:text-gray-400 focus:border-purple-400 focus:ring-purple-400/20 transition-all duration-300"
              />
            </div>
            {emailForm.formState.errors.email && (
              <p className="text-red-400 text-xs sm:text-sm">
                {emailForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 sm:h-14 text-sm sm:text-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold cyber-button"
          >
            {isLoading ? "Sending OTP..." : "Send OTP"}
          </Button>

          <div className="text-center">
            <button
              type="button"
              onClick={onBackToSignIn}
              className="inline-flex items-center space-x-2 text-purple-400 hover:text-purple-300 transition-colors text-sm sm:text-base"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Sign In</span>
            </button>
          </div>
        </form>
      )}

      {/* ── Step 2: OTP ── */}
      {step === 2 && (
        <div className="space-y-6">
          {/* 6-digit OTP boxes */}
          <div className="flex justify-center gap-2 sm:gap-3 animate-fade-in-up">
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => {
                  otpRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(i, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(i, e)}
                onPaste={i === 0 ? handleOtpPaste : undefined}
                className={`
                  w-11 h-14 sm:w-13 sm:h-16 text-center text-xl font-bold
                  bg-purple-900/50 border rounded-lg text-white
                  focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all duration-200
                  ${digit ? "border-purple-400" : "border-purple-700/50"}
                `}
              />
            ))}
          </div>

          <Button
            onClick={onVerifyOTP}
            disabled={isLoading}
            className="w-full h-12 sm:h-14 text-sm sm:text-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold cyber-button"
          >
            {isLoading ? "Verifying..." : "Verify OTP"}
          </Button>

          <div className="flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setOtp(Array(6).fill(""));
                setApiError("");
              }}
              className="inline-flex items-center space-x-1 text-purple-400 hover:text-purple-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Change email</span>
            </button>
            <button
              type="button"
              onClick={onResendOTP}
              disabled={isLoading}
              className="text-purple-400 hover:text-purple-300 transition-colors disabled:opacity-50"
            >
              Resend OTP
            </button>
          </div>
        </div>
      )}

      {/* ── Step 3: New Password ── */}
      {step === 3 && (
        <form
          onSubmit={passwordForm.handleSubmit(onResetPassword)}
          className="space-y-4 sm:space-y-6"
        >
          {/* New Password */}
          <div className="space-y-2 animate-fade-in-up">
            <div className="relative form-field">
              <Lock className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
              <Input
                {...passwordForm.register("newPassword", {
                  required: "New password is required",
                  minLength: {
                    value: 8,
                    message: "Password must be at least 8 characters",
                  },
                })}
                type={showNewPassword ? "text" : "password"}
                placeholder="New Password"
                className="pl-10 sm:pl-12 pr-10 sm:pr-12 h-12 sm:h-14 text-sm sm:text-base bg-purple-900/50 border-purple-700/50 text-white placeholder:text-gray-400 focus:border-purple-400 focus:ring-purple-400/20 transition-all duration-300"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
              >
                {showNewPassword ? (
                  <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </button>
            </div>
            {passwordForm.formState.errors.newPassword && (
              <p className="text-red-400 text-xs sm:text-sm">
                {passwordForm.formState.errors.newPassword.message}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div
            className="space-y-2 animate-fade-in-up"
            style={{ animationDelay: "0.1s" }}
          >
            <div className="relative form-field">
              <Lock className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
              <Input
                {...passwordForm.register("confirmPassword", {
                  required: "Please confirm your new password",
                  validate: (value) =>
                    value === newPassword || "Passwords don't match",
                })}
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm New Password"
                className="pl-10 sm:pl-12 pr-10 sm:pr-12 h-12 sm:h-14 text-sm sm:text-base bg-purple-900/50 border-purple-700/50 text-white placeholder:text-gray-400 focus:border-purple-400 focus:ring-purple-400/20 transition-all duration-300"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </button>
            </div>
            {passwordForm.formState.errors.confirmPassword && (
              <p className="text-red-400 text-xs sm:text-sm">
                {passwordForm.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 sm:h-14 text-sm sm:text-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold cyber-button"
          >
            {isLoading ? "Resetting Password..." : "Reset Password"}
          </Button>
        </form>
      )}
    </div>
  );
}
