"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Building2, CheckCircle2, Loader2, PauseCircle } from "lucide-react";
import OrganizationCard from "./OrganizationCard";
import { AdminOrganizationService } from "@/services/admin-service/organization.service";
import AdminStateCard from "@/components/admin/AdminStateCard";

type OrganizationCardsContentProps = {
  search?: string;
  status?: string;
};

function StatCard({
  icon,
  value,
  label,
  valueClass,
  iconBg,
}: {
  icon: ReactNode;
  value: number;
  label: string;
  valueClass: string;
  iconBg: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-4">
      <div className={`inline-flex rounded-lg border p-2 ${iconBg}`}>{icon}</div>
      <div className="mt-3">
        <p className={`text-2xl font-bold tabular-nums ${valueClass}`}>{value}</p>
        <p className="mt-0.5 text-xs text-slate-400">{label}</p>
      </div>
    </div>
  );
}

type OrgListResponse = Awaited<
  ReturnType<typeof AdminOrganizationService.getAllOrganizations>
>;

const OrganizationCardsContent = ({
  search,
  status,
}: OrganizationCardsContentProps) => {
  const [response, setResponse] = useState<OrgListResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    AdminOrganizationService.getAllOrganizations(search)
      .then((res) => {
        if (active) setResponse(res);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search]);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading organizations…
      </div>
    );
  }

  if (!response || response.error) {
    return (
      <AdminStateCard
        tone="danger"
        title="Failed to load organizations"
        description={response?.message ?? "Failed to load organizations"}
      />
    );
  }

  const allData =
    response.data?.map((org) => ({
      name: org.organizationName,
      id: org.id,
      description: org.details?.trim() || null,
      website: org.website?.trim() || null,
      phone: org.phone?.trim() || null,
      email: org.email?.trim() || null,
      status: org.status as "Active" | "Inactive",
      organizationType: org.organizationType?.trim() || null,
      foundedDate: org.foundedDate?.trim() || null,
      joinedDate: org.joinedDate?.trim() || null,
      coreFocus1: org.coreFocus1?.trim() || null,
      coreFocus2: org.coreFocus2?.trim() || null,
      coreFocus3: org.coreFocus3?.trim() || null,
      username: org.username?.trim() || null,
    })) ?? [];

  const activeCount = allData.filter((o) => o.status === "Active").length;
  const inactiveCount = allData.length - activeCount;

  const activeFilter = status && status !== "all" ? status.toLowerCase() : null;
  const formattedData = activeFilter
    ? allData.filter((o) => o.status.toLowerCase() === activeFilter)
    : allData;

  const hasSearch = Boolean(search?.trim());
  const hasFilter = Boolean(activeFilter);

  const resultLabel = (() => {
    const count = formattedData.length;
    const noun = count === 1 ? "organization" : "organizations";
    if (!hasSearch && !hasFilter) return `${count} ${noun}`;
    const parts: string[] = [];
    if (hasSearch) parts.push(`"${search}"`);
    if (hasFilter) parts.push(status!.charAt(0).toUpperCase() + status!.slice(1));
    return `${count} ${noun} · ${parts.join(" · ")}`;
  })();

  return (
    <>
      {/* ── KPI STAT CARDS ── */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          icon={<Building2 className="h-4 w-4 text-violet-400" />}
          value={allData.length}
          label="Total Organizations"
          valueClass="text-slate-100"
          iconBg="border-violet-500/20 bg-violet-500/10"
        />
        <StatCard
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-400" />}
          value={activeCount}
          label="Active"
          valueClass="text-emerald-300"
          iconBg="border-emerald-500/20 bg-emerald-500/10"
        />
        <StatCard
          icon={<PauseCircle className="h-4 w-4 text-amber-400" />}
          value={inactiveCount}
          label="Inactive"
          valueClass="text-amber-300"
          iconBg="border-amber-500/20 bg-amber-500/10"
        />
      </div>

      {/* ── RESULT COUNT ── */}
      <p className="text-xs text-slate-500">{resultLabel}</p>

      {/* ── LIST ── */}
      {formattedData.length === 0 ? (
        <AdminStateCard
          title={hasSearch ? "No matching organizations" : "No organizations found"}
          description={
            hasSearch
              ? "Try a different organization name or clear the search."
              : hasFilter
                ? "No organizations match this status filter."
                : "Organizations will appear here once they are created."
          }
        />
      ) : (
        <ul
          className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,24rem),1fr))] gap-3 sm:gap-4 md:gap-5"
          aria-label="Organization list"
        >
          {formattedData.map((org) => (
            <li key={org.id} className="h-full">
              <OrganizationCard {...org} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

export default OrganizationCardsContent;
