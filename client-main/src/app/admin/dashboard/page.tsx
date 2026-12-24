"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  BookMarked,
  Building2,
  CheckCircle2,
  CircleSlash2,
  FileText,
  Loader2,
  Users,
} from "lucide-react";
import { AdminOrganizationService } from "@/services/admin-service/organization.service";
import AdminPageShell from "@/components/admin/AdminPageShell";
import AdminStateCard from "@/components/admin/AdminStateCard";

const QUICK_ACTIONS = [
  {
    href: "/admin/organization",
    label: "Organizations",
    description: "Manage org accounts, profile data, and status",
    Icon: Building2,
    iconClass: "border-violet-400/30 bg-violet-500/15 text-violet-300",
  },
  {
    href: "/admin/students",
    label: "Students",
    description: "Browse all enrolled students across the platform",
    Icon: Users,
    iconClass: "border-blue-400/30 bg-blue-500/15 text-blue-300",
  },
  {
    href: "/admin/blogs/manage-blogs",
    label: "Blogs",
    description: "Publish and manage cybersecurity blog content",
    Icon: FileText,
    iconClass: "border-cyan-400/30 bg-cyan-500/15 text-cyan-300",
  },
  {
    href: "/admin/knowledge-base",
    label: "Knowledge Base",
    description: "Manage AI knowledge articles and vector embeddings",
    Icon: BookMarked,
    iconClass: "border-indigo-400/30 bg-indigo-500/15 text-indigo-300",
  },
] as const;

type OrgListResponse = Awaited<
  ReturnType<typeof AdminOrganizationService.getAllOrganizations>
>;

const DashboardPage = () => {
  const [response, setResponse] = useState<OrgListResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    AdminOrganizationService.getAllOrganizations()
      .then((res) => {
        if (active) setResponse(res);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return (
      <AdminPageShell
        title="Admin Dashboard"
        description="Overview of platform administration and organization health."
        icon={<BarChart3 className="h-4 w-4" />}
      >
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading dashboard…
        </div>
      </AdminPageShell>
    );
  }

  if (!response || response.error) {
    return (
      <AdminPageShell
        title="Admin Dashboard"
        description="Overview of platform administration and organization health."
        icon={<BarChart3 className="h-4 w-4" />}
      >
        <AdminStateCard
          tone="danger"
          title="Failed to load dashboard data"
          description={response?.message ?? "Failed to load dashboard data"}
        />
      </AdminPageShell>
    );
  }

  const organizations = response.data;
  const activeCount = organizations.filter((org) => org.status === "Active").length;
  const inactiveCount = organizations.length - activeCount;

  return (
    <AdminPageShell
      title="Admin Dashboard"
      description="Overview of platform administration and organization health."
      icon={<BarChart3 className="h-4 w-4" />}
    >
      {/* Platform stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="rounded-lg border border-slate-800/80 bg-slate-900/60 px-3 py-3 sm:px-4">
          <div className="mb-2 flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
              Total
            </span>
          </div>
          <p className="text-2xl font-bold leading-none tracking-tight text-slate-100 sm:text-3xl">
            {organizations.length}
          </p>
          <p className="mt-1.5 text-[11px] text-slate-500">Organizations</p>
        </div>

        <div className="rounded-lg border border-emerald-900/40 bg-emerald-950/25 px-3 py-3 sm:px-4">
          <div className="mb-2 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-[10px] font-medium uppercase tracking-wide text-emerald-600">
              Active
            </span>
          </div>
          <p className="text-2xl font-bold leading-none tracking-tight text-emerald-300 sm:text-3xl">
            {activeCount}
          </p>
          <p className="mt-1.5 text-[11px] text-emerald-600/80">Organizations</p>
        </div>

        <div className="rounded-lg border border-amber-900/40 bg-amber-950/20 px-3 py-3 sm:px-4">
          <div className="mb-2 flex items-center gap-1.5">
            <CircleSlash2 className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-[10px] font-medium uppercase tracking-wide text-amber-600">
              Inactive
            </span>
          </div>
          <p className="text-2xl font-bold leading-none tracking-tight text-amber-300 sm:text-3xl">
            {inactiveCount}
          </p>
          <p className="mt-1.5 text-[11px] text-amber-600/80">Organizations</p>
        </div>
      </div>

      {/* Quick access */}
      <div>
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
          Quick Access
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {QUICK_ACTIONS.map(({ href, label, description, Icon, iconClass }) => (
            <Link key={href} href={href} className="group block">
              <div className="flex h-full flex-col rounded-xl border border-slate-800/80 bg-slate-900/50 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-500/30 hover:bg-slate-900/80 hover:shadow-lg hover:shadow-violet-950/30">
                <div
                  className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg border ${iconClass}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-sm font-semibold text-slate-100 transition-colors group-hover:text-violet-200">
                  {label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AdminPageShell>
  );
};

export default DashboardPage;
