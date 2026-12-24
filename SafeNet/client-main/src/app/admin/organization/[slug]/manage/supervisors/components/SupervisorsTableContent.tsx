"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import AdminKpiGrid from "@/components/admin/AdminKpiGrid";
import AdminStateCard from "@/components/admin/AdminStateCard";
import {
  AdminSupervisorsService,
  type OrgSupervisorListItem,
  type SupervisorStatus,
} from "@/services/admin-service/supervisors.service";
import { Layers, Loader2, ShieldCheck, UserCheck, UserX } from "lucide-react";

const STATUS_STYLES: Record<SupervisorStatus, string> = {
  active:   "border border-emerald-500/20 bg-emerald-500/10 text-emerald-200",
  invited:  "border border-amber-500/20 bg-amber-500/10 text-amber-200",
  inactive: "border border-slate-700 bg-slate-800/60 text-slate-400",
};

function StatusBadge({ status }: { status: SupervisorStatus }) {
  return (
    <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 font-medium capitalize ${STATUS_STYLES[status]}`}>
      {status}
    </Badge>
  );
}

function BatchList({ batches }: { batches: OrgSupervisorListItem["assignedBatches"] }) {
  if (batches.length === 0) {
    return <span className="text-xs text-slate-500">—</span>;
  }
  return (
    <div className="flex flex-wrap gap-1">
      {batches.map((b) => (
        <Badge
          key={b.id}
          variant="secondary"
          className="border border-violet-300/20 bg-violet-500/10 text-violet-200 text-[10px] px-1.5 py-0"
        >
          {b.name}
        </Badge>
      ))}
    </div>
  );
}

function toDateLabel(value: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-LK", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(d);
}

function SupervisorsTable({ supervisors }: { supervisors: OrgSupervisorListItem[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-500">
            <th className="px-4 py-2.5 font-semibold">Name</th>
            <th className="hidden px-4 py-2.5 font-semibold md:table-cell">Email</th>
            <th className="hidden px-4 py-2.5 font-semibold sm:table-cell">Status</th>
            <th className="hidden px-4 py-2.5 font-semibold lg:table-cell">Batches</th>
            <th className="hidden px-4 py-2.5 font-semibold xl:table-cell">Last login</th>
          </tr>
        </thead>
        <tbody>
          {supervisors.map((sup) => (
            <tr
              key={sup.id}
              className="border-b border-slate-800/50 transition-colors hover:bg-slate-900/60"
            >
              <td className="px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-100">
                    {sup.firstName} {sup.lastName}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 md:hidden">
                    {sup.email}
                  </p>
                  <div className="mt-1 sm:hidden">
                    <StatusBadge status={sup.status} />
                  </div>
                </div>
              </td>
              <td className="hidden px-4 py-3 text-xs text-slate-400 md:table-cell">
                {sup.email}
              </td>
              <td className="hidden px-4 py-3 sm:table-cell">
                <StatusBadge status={sup.status} />
              </td>
              <td className="hidden px-4 py-3 lg:table-cell">
                <BatchList batches={sup.assignedBatches} />
              </td>
              <td className="hidden px-4 py-3 text-xs text-slate-500 xl:table-cell">
                {toDateLabel(sup.lastLoginAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type SupervisorsTableContentProps = {
  orgId: string;
  search?: string;
};

type SupervisorsResponse = Awaited<
  ReturnType<typeof AdminSupervisorsService.getSupervisorsByOrganization>
>;

const SupervisorsTableContent = ({ orgId, search }: SupervisorsTableContentProps) => {
  const [response, setResponse] = useState<SupervisorsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    AdminSupervisorsService.getSupervisorsByOrganization(orgId, search)
      .then((res) => {
        if (active) setResponse(res);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orgId, search]);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading supervisors…
      </div>
    );
  }

  if (!response || ("error" in response && response.error)) {
    return (
      <AdminStateCard
        tone="danger"
        title="Failed to load supervisors"
        description={response?.message ?? "Failed to load supervisors"}
      />
    );
  }

  const supervisors = response.data ?? [];
  const activeCount   = supervisors.filter((s) => s.status === "active").length;
  const invitedCount  = supervisors.filter((s) => s.status === "invited").length;
  const hasSearch = Boolean(search?.trim());

  return (
    <>
      <AdminKpiGrid
        items={[
          {
            label: "Supervisors",
            value: supervisors.length,
            icon: <UserCheck className="h-3.5 w-3.5 text-violet-400" />,
          },
          {
            label: "Active",
            value: activeCount,
            icon: <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />,
          },
          {
            label: "Pending",
            value: invitedCount,
            icon: <UserX className="h-3.5 w-3.5 text-amber-400" />,
          },
        ]}
      />

      {supervisors.length === 0 ? (
        <AdminStateCard
          title={hasSearch ? "No matching supervisors" : "No supervisors found"}
          description={
            hasSearch
              ? "Try a different name or email."
              : "No supervisors have been added to this organization yet."
          }
          icon={<Layers className="h-4 w-4 text-muted-foreground" />}
        />
      ) : (
        <Card className="border-slate-800/80 bg-slate-950/70">
          <CardContent className="p-0 pb-1">
            <SupervisorsTable supervisors={supervisors} />
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default SupervisorsTableContent;
