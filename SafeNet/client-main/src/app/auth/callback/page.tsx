"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { setAuthCookies } from "@/lib/auth-cookies";

// Where each role lands after authentication (mirrors middleware roleHome).
const roleHome: Record<string, string> = {
  student: "/dashboard/student",
  org_student: "/dashboard/student",
  organization: "/dashboard/organization",
  supervisor: "/supervisor/dashboard",
  admin: "/admin",
};

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const effectiveRole = searchParams.get("effectiveRole");

    if (!effectiveRole || !roleHome[effectiveRole]) {
      router.replace("/login");
      return;
    }

    setAuthCookies({
      effectiveRole,
      orgId: searchParams.get("orgId"),
      studentId: searchParams.get("studentId"),
      supervisorId: searchParams.get("supervisorId"),
    });

    router.replace(roleHome[effectiveRole]);
  }, [router, searchParams]);

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <p className="text-white animate-pulse">Signing you in...</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-900 flex items-center justify-center">
          <p className="text-white">Loading...</p>
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
