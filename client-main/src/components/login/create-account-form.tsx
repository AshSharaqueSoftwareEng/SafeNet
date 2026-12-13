"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  Phone,
  Globe,
} from "lucide-react";
import { GoogleSignInButton } from "@/components/login/google-sign-in-button";
import { useRouter } from "next/navigation";
import { setAuthCookies } from "@/lib/auth-cookies";

// Student Schema
const studentSchema = z
  .object({
    firstName: z.string().min(2, "First name must be at least 2 characters"),
    lastName: z.string().min(2, "Last name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

const organizationSchema = z
  .object({
    organizationName: z
      .string()
      .min(2, "Organization name must be at least 2 characters"),
    organizationType: z
      .string()
      .refine(
        (value) => ["remote", "hybrid", "onsite"].includes(value),
        "Please select an organization type",
      ),
    email: z.string().email("Please enter a valid email address"),
    website: z
      .string()
      .url("Please enter a valid website URL")
      .optional()
      .or(z.literal("")),
    contactNumber: z
      .string()
      .regex(/^[0-9+\-\s()]+$/, "Please enter a valid phone number"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type StudentFormData = z.infer<typeof studentSchema>;
type OrganizationFormData = z.infer<typeof organizationSchema>;
type UserRole = "student" | "organization" | null;

interface CreateAccountFormProps {
  onToggleMode?: () => void;
}

export function CreateAccountForm({ onToggleMode }: CreateAccountFormProps) {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();

  const studentForm = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const organizationForm = useForm<OrganizationFormData>({
    resolver: zodResolver(organizationSchema),
    defaultValues: {
      organizationName: "",
      organizationType: "",
      email: "",
      website: "",
      contactNumber: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onStudentSubmit = async (values: StudentFormData) => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/user/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: values.email.split("@")[0],
            firstName: values.firstName,
            lastName: values.lastName,
            email: values.email,
            password: values.password,
            confirmPassword: values.confirmPassword,
            role: "student",
            organizationId: null,
          }),
        },
      );

      const data = await response.json();
      if (response.ok) {
        // Auto-login after registration
        const loginRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/user/login`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              username: values.email,
              password: values.password,
            }),
          },
        );
        const loginData = await loginRes.json();
        if (loginRes.ok) {
          // First-party cookies so the middleware lets us into the dashboard
          // (the backend's cookies live on another domain in production).
          setAuthCookies(loginData.data ?? {});
          router.push("/dashboard/student");
        } else {
          // Registration worked but auto-login failed — send to sign-in
          onToggleMode?.();
        }
      } else {
        setErrorMessage(data.message || "Failed to create account");
      }
    } catch (err) {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const onOrganizationSubmit = async (values: OrganizationFormData) => {
    try {
      setIsLoading(true);
      setErrorMessage(null);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/organization/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            plan: "free",
            username: values.email,
            email: values.email,
            organizationName: values.organizationName,
            organizationType: values.organizationType,
            contactNumber: values.contactNumber,
            password: values.password,
            website: values.website || undefined,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(
          data.message || "Failed to create organization account",
        );
        return;
      }

      // ── Auto-login so cookies are set before redirecting ──
      const loginRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/user/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include", // ← critical: sets the cookie
          body: JSON.stringify({
            username: values.email,
            password: values.password,
          }),
        },
      );

      const loginData = await loginRes.json();
      if (loginRes.ok) {
        // First-party cookies so the middleware treats us as authenticated
        // (the backend's cookies live on another domain in production).
        setAuthCookies(loginData.data ?? {});
      }

      // Redirect to subscription plans (now authenticated)
      router.push(
        `/subscription/plans?orgId=${data.organizationId}&email=${encodeURIComponent(values.email)}&name=${encodeURIComponent(values.organizationName)}`,
      );
    } catch (err) {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Role Selection Screen ────────────────────────────────────────────────
  if (userRole === null) {
    return (
      <div className="w-full space-y-6 sm:space-y-8 animate-slide-in-left">
        <div className="text-center space-y-2 animate-fade-in-up">
          <h1 className="text-3xl sm:text-4xl font-bold text-white">
            CREATE ACCOUNT
          </h1>
          <p className="text-sm sm:text-base text-gray-300">
            Select your account type
          </p>
        </div>

        <div
          className="space-y-4 sm:space-y-6 animate-fade-in-up"
          style={{ animationDelay: "0.2s" }}
        >
          <button
            onClick={() => setUserRole("student")}
            className="w-full p-4 sm:p-6 border-2 border-purple-700/50 hover:border-purple-400 rounded-lg bg-purple-900/30 hover:bg-purple-900/50 transition-all duration-300 group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-purple-600/30 group-hover:bg-purple-600/50 rounded-lg flex items-center justify-center transition-colors">
                <User className="w-6 h-6 sm:w-7 sm:h-7 text-purple-400" />
              </div>
              <div className="text-left">
                <h3 className="text-lg sm:text-xl font-semibold text-white group-hover:text-purple-300 transition-colors">
                  Student
                </h3>
                <p className="text-xs sm:text-sm text-gray-400">
                  Create a student account to learn
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={() => setUserRole("organization")}
            className="w-full p-4 sm:p-6 border-2 border-blue-700/50 hover:border-blue-400 rounded-lg bg-blue-900/30 hover:bg-blue-900/50 transition-all duration-300 group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-blue-600/30 group-hover:bg-blue-600/50 rounded-lg flex items-center justify-center transition-colors">
                <Building2 className="w-6 h-6 sm:w-7 sm:h-7 text-blue-400" />
              </div>
              <div className="text-left">
                <h3 className="text-lg sm:text-xl font-semibold text-white group-hover:text-blue-300 transition-colors">
                  Organization
                </h3>
                <p className="text-xs sm:text-sm text-gray-400">
                  Create an organization account
                </p>
              </div>
            </div>
          </button>
        </div>

        <div className="text-center pt-4">
          <button
            type="button"
            onClick={() => onToggleMode?.()}
            className="text-sm text-blue-400 hover:underline"
          >
            Already have an account? Sign in
          </button>
        </div>
      </div>
    );
  }

  // ─── Student Form ─────────────────────────────────────────────────────────
  if (userRole === "student") {
    return (
      <div className="w-full space-y-6 sm:space-y-8 animate-slide-in-left">
        <div className="text-center space-y-2 animate-fade-in-up">
          <h1 className="text-3xl sm:text-4xl font-bold text-white">
            Create Student Account
          </h1>
          <p className="text-sm sm:text-base text-gray-300">
            Start your Cyber journey!
          </p>
        </div>

        <form
          onSubmit={studentForm.handleSubmit(onStudentSubmit)}
          className="space-y-4 sm:space-y-6"
          autoComplete="off"
        >
          {/* Error message */}
          {errorMessage && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {errorMessage}
            </div>
          )}

          {/* First Name */}
          <div
            className="space-y-2 animate-fade-in-up"
            style={{ animationDelay: "0.1s" }}
          >
            <div className="relative form-field">
              <User className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
              <Input
                {...studentForm.register("firstName")}
                type="text"
                autoComplete="off"
                placeholder="First Name"
                className="pl-10 sm:pl-12 h-12 sm:h-14 text-sm sm:text-base bg-purple-900/50 border-purple-700/50 text-white placeholder:text-gray-400 focus:border-purple-400 focus:ring-purple-400/20 transition-all duration-300"
              />
            </div>
            {studentForm.formState.errors.firstName && (
              <p className="text-red-400 text-xs sm:text-sm">
                {studentForm.formState.errors.firstName.message}
              </p>
            )}
          </div>

          {/* Last Name */}
          <div
            className="space-y-2 animate-fade-in-up"
            style={{ animationDelay: "0.15s" }}
          >
            <div className="relative form-field">
              <User className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
              <Input
                {...studentForm.register("lastName")}
                type="text"
                autoComplete="off"
                placeholder="Last Name"
                className="pl-10 sm:pl-12 h-12 sm:h-14 text-sm sm:text-base bg-purple-900/50 border-purple-700/50 text-white placeholder:text-gray-400 focus:border-purple-400 focus:ring-purple-400/20 transition-all duration-300"
              />
            </div>
            {studentForm.formState.errors.lastName && (
              <p className="text-red-400 text-xs sm:text-sm">
                {studentForm.formState.errors.lastName.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div
            className="space-y-2 animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
            <div className="relative form-field">
              <Mail className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
              <Input
                {...studentForm.register("email")}
                type="email"
                autoComplete="off"
                placeholder="Email address"
                className="pl-10 sm:pl-12 h-12 sm:h-14 text-sm sm:text-base bg-purple-900/50 border-purple-700/50 text-white placeholder:text-gray-400 focus:border-purple-400 focus:ring-purple-400/20 transition-all duration-300"
              />
            </div>
            {studentForm.formState.errors.email && (
              <p className="text-red-400 text-xs sm:text-sm">
                {studentForm.formState.errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div
            className="space-y-2 animate-fade-in-up"
            style={{ animationDelay: "0.3s" }}
          >
            <div className="relative form-field">
              <Lock className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
              <Input
                {...studentForm.register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="Password (min 8 characters)"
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
            {studentForm.formState.errors.password && (
              <p className="text-red-400 text-xs sm:text-sm">
                {studentForm.formState.errors.password.message}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div
            className="space-y-2 animate-fade-in-up"
            style={{ animationDelay: "0.4s" }}
          >
            <div className="relative form-field">
              <Lock className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
              <Input
                {...studentForm.register("confirmPassword")}
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Confirm Password"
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
            {studentForm.formState.errors.confirmPassword && (
              <p className="text-red-400 text-xs sm:text-sm">
                {studentForm.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>

          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "0.5s" }}
          >
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 sm:h-14 text-sm sm:text-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold cyber-button"
            >
              {isLoading ? "Creating Account..." : "Create Account"}
            </Button>
          </div>

          <div className="text-center pt-2">
            <p className="text-sm text-gray-300">or</p>
            <div className="mt-3">
              <GoogleSignInButton />
            </div>
          </div>

          <div className="text-center pt-4">
            <button
              type="button"
              onClick={() => setUserRole(null)}
              className="text-sm text-blue-400 hover:underline"
            >
              ← Back to role selection
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ─── Organization Form ────────────────────────────────────────────────────
  if (userRole === "organization") {
    return (
      <div className="w-full space-y-6 sm:space-y-8 animate-slide-in-left">
        <div className="text-center space-y-2 animate-fade-in-up">
          <h1 className="text-3xl sm:text-4xl font-bold text-white">
            Create Organization Account
          </h1>
          <p className="text-sm sm:text-base text-gray-300">
            Register your organization
          </p>
        </div>

        <form
          onSubmit={organizationForm.handleSubmit(onOrganizationSubmit)}
          className="space-y-4 sm:space-y-6"
          autoComplete="off"
        >
          {/* Error message */}
          {errorMessage && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {errorMessage}
            </div>
          )}

          {/* Organization Name */}
          <div
            className="space-y-2 animate-fade-in-up"
            style={{ animationDelay: "0.1s" }}
          >
            <div className="relative form-field">
              <Building2 className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
              <Input
                {...organizationForm.register("organizationName")}
                type="text"
                autoComplete="off"
                placeholder="Organization Name"
                className="pl-10 sm:pl-12 h-12 sm:h-14 text-sm sm:text-base bg-purple-900/50 border-purple-700/50 text-white placeholder:text-gray-400 focus:border-purple-400 focus:ring-purple-400/20 transition-all duration-300"
              />
            </div>
            {organizationForm.formState.errors.organizationName && (
              <p className="text-red-400 text-xs sm:text-sm">
                {organizationForm.formState.errors.organizationName.message}
              </p>
            )}
          </div>

          {/* Organization Type */}
          <div
            className="space-y-2 animate-fade-in-up"
            style={{ animationDelay: "0.15s" }}
          >
            <div className="relative form-field">
              <Building2 className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none z-10" />
              <select
                {...organizationForm.register("organizationType")}
                className="w-full pl-10 sm:pl-12 pr-4 h-12 sm:h-14 text-sm sm:text-base bg-purple-900/50 border border-purple-700/50 text-white focus:border-purple-400 transition-all duration-300 rounded-md appearance-none cursor-pointer"
              >
                <option value="" disabled>
                  Select Organization Type
                </option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-Site</option>
              </select>
            </div>
            {organizationForm.formState.errors.organizationType && (
              <p className="text-red-400 text-xs sm:text-sm">
                {organizationForm.formState.errors.organizationType.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div
            className="space-y-2 animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
            <div className="relative form-field">
              <Mail className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
              <Input
                {...organizationForm.register("email")}
                type="email"
                autoComplete="off"
                placeholder="Organization Email"
                className="pl-10 sm:pl-12 h-12 sm:h-14 text-sm sm:text-base bg-purple-900/50 border-purple-700/50 text-white placeholder:text-gray-400 focus:border-purple-400 focus:ring-purple-400/20 transition-all duration-300"
              />
            </div>
            {organizationForm.formState.errors.email && (
              <p className="text-red-400 text-xs sm:text-sm">
                {organizationForm.formState.errors.email.message}
              </p>
            )}
          </div>

          {/* Website */}
          <div
            className="space-y-2 animate-fade-in-up"
            style={{ animationDelay: "0.25s" }}
          >
            <div className="relative form-field">
              <Globe className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
              <Input
                {...organizationForm.register("website")}
                type="url"
                autoComplete="off"
                placeholder="Website (Optional) - https://example.com"
                className="pl-10 sm:pl-12 h-12 sm:h-14 text-sm sm:text-base bg-purple-900/50 border-purple-700/50 text-white placeholder:text-gray-400 focus:border-purple-400 focus:ring-purple-400/20 transition-all duration-300"
              />
            </div>
            {organizationForm.formState.errors.website && (
              <p className="text-red-400 text-xs sm:text-sm">
                {organizationForm.formState.errors.website.message}
              </p>
            )}
          </div>

          {/* Contact Number */}
          <div
            className="space-y-2 animate-fade-in-up"
            style={{ animationDelay: "0.3s" }}
          >
            <div className="relative form-field">
              <Phone className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
              <Input
                {...organizationForm.register("contactNumber")}
                type="tel"
                autoComplete="off"
                placeholder="Contact Number - +94 45 123-4567"
                className="pl-10 sm:pl-12 h-12 sm:h-14 text-sm sm:text-base bg-purple-900/50 border-purple-700/50 text-white placeholder:text-gray-400 focus:border-purple-400 focus:ring-purple-400/20 transition-all duration-300"
              />
            </div>
            {organizationForm.formState.errors.contactNumber && (
              <p className="text-red-400 text-xs sm:text-sm">
                {organizationForm.formState.errors.contactNumber.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div
            className="space-y-2 animate-fade-in-up"
            style={{ animationDelay: "0.35s" }}
          >
            <div className="relative form-field">
              <Lock className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
              <Input
                {...organizationForm.register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="Password (min 8 characters)"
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
            {organizationForm.formState.errors.password && (
              <p className="text-red-400 text-xs sm:text-sm">
                {organizationForm.formState.errors.password.message}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div
            className="space-y-2 animate-fade-in-up"
            style={{ animationDelay: "0.4s" }}
          >
            <div className="relative form-field">
              <Lock className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
              <Input
                {...organizationForm.register("confirmPassword")}
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Confirm Password"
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
            {organizationForm.formState.errors.confirmPassword && (
              <p className="text-red-400 text-xs sm:text-sm">
                {organizationForm.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>

          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "0.5s" }}
          >
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 sm:h-14 text-sm sm:text-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold cyber-button"
            >
              {isLoading ? "Creating Account..." : "Create Account"}
            </Button>
          </div>

          <div className="text-center pt-4">
            <button
              type="button"
              onClick={() => setUserRole(null)}
              className="text-sm text-blue-400 hover:underline"
            >
              ← Back to role selection
            </button>
          </div>
        </form>
      </div>
    );
  }
}

export default CreateAccountForm;
