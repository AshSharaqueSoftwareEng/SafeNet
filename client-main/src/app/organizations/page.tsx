"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OrganizationDashboardv from "../../components/org-dashboard/OrganizationDashboard";

export default function OrganizationDashboard() {
  const router = useRouter();
  const [effectiveRole, setEffectiveRole] = useState<string | null>(null);

  useEffect(() => {
    // Get role from cookie
    const cookies = document.cookie.split(';');
    const roleCookie = cookies.find(c => c.trim().startsWith('effectiveRole='));
    const role = roleCookie ? roleCookie.split('=')[1] : null;

    setEffectiveRole(role);

    // Redirect students away
    if (role === 'student') {
      router.replace('/dashboard/student');
    }
  }, [router]);

  // Show loading or nothing while checking role
  if (effectiveRole === 'student') {
    return <div className="min-h-screen bg-[#0d0523]" />;
  }

  // Only render for organization users
  if (effectiveRole === 'organization') {
    return OrganizationDashboardv();
  }

  // Fallback
  return <div className="min-h-screen bg-[#0d0523]" />;
}
