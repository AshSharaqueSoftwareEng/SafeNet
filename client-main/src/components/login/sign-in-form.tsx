"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Lock, Eye, EyeOff } from "lucide-react";
import { GoogleSignInButton } from "@/components/login/google-sign-in-button";
import { useRouter } from "next/navigation";
import { BASE_BACKEND_URL } from "@/common/stats";
import { setAuthCookies } from "@/lib/auth-cookies";

interface SignInFormData {
  username: string;
  password: string;
}

interface SignInFormProps {
  onToggleMode: () => void;
  onForgotPassword?: () => void;
}

export function SignInForm({
  onToggleMode,
  onForgotPassword,
}: SignInFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isStudent, setIsStudent] = useState(false);
  const [isOrganization, setIsOrganization] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormData>({
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const handleStudentChange = (checked: boolean) => {
    setIsStudent(checked);
    if (checked) setIsOrganization(false);
  };

  const handleOrganizationChange = (checked: boolean) => {
    setIsOrganization(checked);
    if (checked) setIsStudent(false);
  };

  const onSubmit = async (data: SignInFormData) => {
    setIsLoading(true);
    setErrorMessage(null);

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || BASE_BACKEND_URL;

    try {
      const response = await fetch(
        `${apiUrl}/api/user/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            username: data.username,
            password: data.password,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        const errorText = result?.message || "Login failed. Please try again.";
        setErrorMessage(errorText);
        console.error("Login failed:", errorText);
        return;
      }

      const { effectiveRole } = result.data || {};
      if (!effectiveRole) {
        setErrorMessage("Unexpected response from server. Please try again.");
        return;
      }

      // Set first-party cookies on the client domain — in production the
      // backend's cookies live on another domain and the middleware can't
      // see them, so navigation to the dashboard would bounce back to /login.
      setAuthCookies(result.data);

      // Navigate based on role
      switch (effectiveRole) {
        case "student":
        case "org_student":
          router.push("/dashboard/student");
          break;
        case "organization":
          router.push("/dashboard/organization");
          break;
        case "admin":
          router.push("/admin");
          break;
        case "supervisor":
          router.push("/supervisor/dashboard");
          break;
        default:
          router.push("/login");
      }
    } catch (err) {
      const errorText = err instanceof Error ? err.message : "Network error. Please check the server.";
      setErrorMessage(errorText);
      console.error("Network error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full space-y-6 sm:space-y-8 animate-slide-in-left">
      <div className="text-center space-y-2 animate-fade-in-up">
        <h1 className="text-3xl sm:text-4xl font-bold text-white">Sign In</h1>
        <p className="text-sm sm:text-base text-gray-300">
          {"Don't have an account? "}
          <button
            onClick={onToggleMode}
            className="text-blue-400 hover:text-blue-300 transition-colors"
          >
            Create an Account
          </button>
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 sm:space-y-6"
        autoComplete="off"
      >
        {/* Username Field */}
        <div
          className="space-y-2 animate-fade-in-up"
          style={{ animationDelay: "0.1s" }}
        >
          <div className="relative form-field">
            <User className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
            <Input
              {...register("username", {
                required: "Username or Email is required",
              })}
              type="email"
              placeholder="Username or Email"
              autoComplete="off"
              spellCheck="false"
              className="pl-10 sm:pl-12 h-12 sm:h-14 text-sm sm:text-base bg-purple-900/50 border-purple-700/50 text-white placeholder:text-gray-400 focus:border-purple-400 focus:ring-purple-400/20 transition-all duration-300"
            />
          </div>
          {errors.username && (
            <p className="text-red-400 text-xs sm:text-sm">
              {errors.username.message}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div
          className="space-y-2 animate-fade-in-up"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="relative form-field">
            <Lock className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
            <Input
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
              })}
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              autoComplete="new-password"
              className="pl-10 sm:pl-12 pr-10 sm:pr-12 h-12 sm:h-14 text-sm sm:text-base bg-purple-900/50 border-purple-700/50 text-white placeholder:text-gray-400 focus:border-purple-400 focus:ring-purple-400/20 transition-all duration-300"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-red-400 text-xs sm:text-sm">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Checkboxes and Forgot Password */}
        <div
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0 animate-fade-in-up"
          style={{ animationDelay: "0.3s" }}
        >
          <button
            type="button"
            onClick={onForgotPassword}
            className="text-purple-400 hover:text-purple-300 text-xs sm:text-sm transition-colors"
          >
            Forget your password ?
          </button>
        </div>

        {/* Sign In Button */}
        {errorMessage && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-300">
            {errorMessage}
          </div>
        )}
        <div className="animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 sm:h-14 text-sm sm:text-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold cyber-button"
          >
            {isLoading ? "Signing In..." : "Sign In"}
          </Button>
        </div>

        {/* Google Sign In */}
        <div className="animate-fade-in-up" style={{ animationDelay: "0.5s" }}>
          <GoogleSignInButton />
        </div>
      </form>
    </div>
  );
}
