"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, Suspense } from "react";
import { User, Building2 } from "lucide-react";
import { setAuthCookies } from "@/lib/auth-cookies";

function GoogleRoleContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  const email = searchParams.get("email") || "";
  const firstName = searchParams.get("firstName") || "";
  const lastName = searchParams.get("lastName") || "";

  // Guard: if no email in params, something went wrong
  if (!email) {
    router.replace("/login");
    return null;
  }

  const handleRoleSelect = async (role: "student" | "organization") => {
    setIsLoading(true);
    setMessage("");
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/user/google/complete`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email, firstName, lastName, role }),
        },
      );

      const data = await response.json();

      if (response.ok) {
        // First-party cookies so the middleware/client JS can read the role
        // (the backend's cookies live on another domain in production).
        setAuthCookies(data.data ?? {});

        switch (data.data.effectiveRole) {
          case "student":
          case "org_student":
            router.push("/dashboard/student");
            break;
          case "organization":
            router.push("/dashboard/organization");
            break;
          default:
            router.push("/login");
        }
      } else {
        setMessage(data.message || "Something went wrong. Please try again.");
      }
    } catch (err) {
      setMessage("Network error. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/cyber-background.png')" }}
      />
      <div className="absolute inset-0 bg-black/60" />

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md space-y-6 sm:space-y-8 animate-slide-in-left">
          {/* Header */}
          <div className="text-center space-y-2 animate-fade-in-up">
            <h1 className="text-3xl sm:text-4xl font-bold text-white">
              Welcome, {firstName || "there"}!
            </h1>
            <p className="text-sm sm:text-base text-gray-300">
              Select your account type to continue
            </p>
            <p className="text-xs text-gray-500">{email}</p>
          </div>

          <div
            className="space-y-4 sm:space-y-6 animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
            {/* Student Option */}
            <button
              onClick={() => handleRoleSelect("student")}
              disabled={isLoading}
              className="w-full p-4 sm:p-6 border-2 border-purple-700/50 hover:border-purple-400 rounded-lg bg-purple-900/30 hover:bg-purple-900/50 transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed"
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
                    Join as a student to learn
                  </p>
                </div>
              </div>
            </button>

            {/* Organization Option */}
            <button
              onClick={() => handleRoleSelect("organization")}
              disabled={isLoading}
              className="w-full p-4 sm:p-6 border-2 border-blue-700/50 hover:border-blue-400 rounded-lg bg-blue-900/30 hover:bg-blue-900/50 transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed"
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
                    Register as an organization
                  </p>
                </div>
              </div>
            </button>
          </div>

          {isLoading && (
            <p className="text-center text-gray-400 animate-pulse">
              Setting up your account...
            </p>
          )}
          {message && <p className="text-center text-red-400">{message}</p>}
        </div>
      </div>
    </div>
  );
}

export default function GoogleRolePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-900 flex items-center justify-center">
          <p className="text-white">Loading...</p>
        </div>
      }
    >
      <GoogleRoleContent />
    </Suspense>
  );
}
