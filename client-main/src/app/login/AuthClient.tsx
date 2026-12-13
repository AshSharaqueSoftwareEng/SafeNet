"use client";

import { useEffect, useState } from "react";
import { SignInForm } from "@/components/login/sign-in-form";
import { CreateAccountForm } from "@/components/login/create-account-form";
import { ResetPasswordForm } from "@/components/login/reset-password-form";

type AuthMode = "signin" | "signup" | "reset";

export default function AuthClient() {
  const [authMode, setAuthMode] = useState<AuthMode>("signin");
  const [alreadySignedIn, setAlreadySignedIn] = useState(false);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const cookieValue = (name: string) =>
      document.cookie
        .split("; ")
        .find((cookie) => cookie.startsWith(`${name}=`))
        ?.split("=")[1];

    const token = cookieValue("token");
    const effectiveRole = cookieValue("effectiveRole");

    if (token) {
      setAlreadySignedIn(true);
      setRole(effectiveRole ?? null);
    }
  }, []);

  if (alreadySignedIn) {
    const destination =
      role === "organization" ? "/dashboard/organization" : "/dashboard/student";

    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-black/70 p-10 text-center shadow-xl shadow-cyan-500/10 backdrop-blur-md">
          <h1 className="text-4xl font-bold text-white mb-4">You are already signed in</h1>
          <p className="text-gray-300 mb-8">
            It looks like you already have an active session. To continue, go to your dashboard.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button
              type="button"
              onClick={() => window.location.assign(destination)}
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:opacity-90"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat animate-background-pulse"
        style={{
          backgroundImage: "url('/cyber-background.png')",
        }}
      />

      {/* Dark Shade Overlay for Background */}
      <div className="absolute inset-0 bg-black/60"></div>

      {/* Animated overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-900/20 via-transparent to-blue-900/20 animate-gradient-shift"></div>

      {/* Floating particles animation - Responsive */}
      <div className="absolute inset-0">
        {/* Desktop particles */}
        <div className="hidden md:block">
          <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-cyan-400 rounded-full animate-bounce delay-0"></div>
          <div className="absolute top-1/3 right-1/3 w-0.5 h-0.5 bg-purple-400 rounded-full animate-bounce delay-300"></div>
          <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-700"></div>
          <div className="absolute bottom-1/3 right-1/4 w-1 h-1 bg-pink-400 rounded-full animate-bounce delay-1000"></div>
          <div className="absolute top-1/2 left-1/6 w-0.5 h-0.5 bg-cyan-300 rounded-full animate-bounce delay-500"></div>
          <div className="absolute top-3/4 right-1/6 w-1 h-1 bg-purple-300 rounded-full animate-bounce delay-1200"></div>
          <div className="absolute top-1/6 right-2/3 w-0.5 h-0.5 bg-blue-300 rounded-full animate-bounce delay-800"></div>
          <div className="absolute bottom-1/6 left-2/3 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-1500"></div>
          <div className="absolute top-1/5 left-3/4 w-1 h-1 bg-pink-300 rounded-full animate-float-slow delay-200"></div>
          <div className="absolute bottom-1/5 right-1/5 w-0.5 h-0.5 bg-cyan-500 rounded-full animate-float-slow delay-600"></div>
          <div className="absolute top-2/3 left-1/5 w-1.5 h-1.5 bg-purple-500 rounded-full animate-float-slow delay-1000"></div>
          <div className="absolute bottom-2/5 right-2/5 w-1 h-1 bg-blue-500 rounded-full animate-float-slow delay-1400"></div>
        </div>

        {/* Mobile particles - fewer and positioned differently */}
        <div className="block md:hidden">
          <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-cyan-400 rounded-full animate-bounce delay-0"></div>
          <div className="absolute top-1/3 right-1/4 w-0.5 h-0.5 bg-purple-400 rounded-full animate-bounce delay-500"></div>
          <div className="absolute bottom-1/3 left-1/3 w-1 h-1 bg-blue-400 rounded-full animate-bounce delay-1000"></div>
          <div className="absolute bottom-1/4 right-1/3 w-0.5 h-0.5 bg-pink-400 rounded-full animate-bounce delay-1500"></div>
          <div className="absolute top-1/2 right-1/6 w-1 h-1 bg-cyan-300 rounded-full animate-float-slow delay-300"></div>
          <div className="absolute bottom-1/2 left-1/6 w-0.5 h-0.5 bg-purple-300 rounded-full animate-float-slow delay-800"></div>
        </div>
      </div>

      {/* Animated light rays - Responsive */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="hidden lg:block">
          <div className="absolute top-1/4 right-1/3 w-px h-32 bg-gradient-to-b from-cyan-400/50 to-transparent animate-light-ray delay-0"></div>
          <div className="absolute bottom-1/3 left-2/3 w-px h-24 bg-gradient-to-t from-purple-400/50 to-transparent animate-light-ray delay-1000"></div>
          <div className="absolute top-1/2 right-1/4 w-px h-20 bg-gradient-to-b from-pink-400/50 to-transparent animate-light-ray delay-2000"></div>
        </div>

        <div className="block lg:hidden">
          <div className="absolute top-1/4 right-1/4 w-px h-16 bg-gradient-to-b from-cyan-400/40 to-transparent animate-light-ray delay-0"></div>
          <div className="absolute bottom-1/3 left-1/2 w-px h-12 bg-gradient-to-t from-purple-400/40 to-transparent animate-light-ray delay-1500"></div>
        </div>
      </div>

      {/* Main Container - Full height, scrollable on mobile */}
      <div className="relative z-10 w-full min-h-screen flex flex-col lg:flex-row">
        {/* Mobile: Title + Form (Stacked) */}
        <div className="lg:hidden w-full flex flex-col min-h-screen">
          <div className="flex-1 flex items-center justify-center px-4 py-12">
            <div className="text-center w-full max-w-sm">
              <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-cyan-400 to-blue-400 mb-2 tracking-wider">
                SAFE
              </h1>
              <h2 className="text-5xl font-bold text-white tracking-widest relative mb-6">
                NET
                <div className="absolute -bottom-3 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse"></div>
              </h2>
              <p className="text-gray-300 text-lg mt-6 tracking-wide">
                Advanced Cyber Security Solutions
              </p>
              <div className="flex justify-center space-x-4 mt-8">
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
              </div>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center px-4 py-2 pb-24">
            <div className="w-full max-w-sm">
              {authMode === "signin" && (
                <SignInForm
                  onToggleMode={() => setAuthMode("signup")}
                  onForgotPassword={() => setAuthMode("reset")}
                />
              )}
              {authMode === "signup" && (
                <CreateAccountForm onToggleMode={() => setAuthMode("signin")} />
              )}
              {authMode === "reset" && (
                <ResetPasswordForm onBackToSignIn={() => setAuthMode("signin")} />
              )}
            </div>
          </div>
        </div>

        <div className="hidden lg:flex w-full h-screen">
          <div className="lg:w-1/2 flex items-center justify-start p-8 lg:p-8 xl:pl-44">
            <div className="w-full max-w-md">
              {authMode === "signin" && (
                <SignInForm
                  onToggleMode={() => setAuthMode("signup")}
                  onForgotPassword={() => setAuthMode("reset")}
                />
              )}
              {authMode === "signup" && (
                <CreateAccountForm onToggleMode={() => setAuthMode("signin")} />
              )}
              {authMode === "reset" && (
                <ResetPasswordForm onBackToSignIn={() => setAuthMode("signin")} />
              )}
            </div>
          </div>

          <div className="lg:w-1/2 flex items-center justify-center p-8">
            <div className="text-center animate-slide-in-right">
              <div className="relative mb-6">
                <h1 className="text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-cyan-400 to-blue-400 mb-2 tracking-wider">
                  SAFE
                </h1>
                <h2 className="text-8xl font-bold text-white tracking-widest relative">
                  NET
                  <div className="absolute -bottom-2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse"></div>
                </h2>
              </div>

              <p className="text-gray-300 text-2xl mt-6 tracking-wide animate-fade-in-up" style={{ animationDelay: "0.5s" }}>
                Advanced Cyber Security Solutions
              </p>

              <div className="flex justify-center space-x-4 mt-8 animate-fade-in-up" style={{ animationDelay: "0.7s" }}>
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
