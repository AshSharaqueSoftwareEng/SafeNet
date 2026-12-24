"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import AdminKpiGrid from "@/components/admin/AdminKpiGrid";
import AdminStateCard from "@/components/admin/AdminStateCard";
import {
  AdminStudentsService,
  type OrgStudentListItem,
} from "@/services/admin-service/students.service";
import { GraduationCap, Layers, Loader2, User, Users } from "lucide-react";

function BatchBadge({ name }: { name?: string | null }) {
  if (name) {
    return (
      <Badge
        variant="secondary"
        className="border border-violet-300/20 bg-violet-500/10 text-violet-200 text-[10px] font-medium"
      >
        {name}
      </Badge>
    );
  }
  return <span className="text-xs text-slate-500">—</span>;
}

function OrgStudentTable({ students }: { students: OrgStudentListItem[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-500">
            <th className="hidden px-4 py-2.5 font-semibold sm:table-cell text-center">ID</th>
            <th className="px-4 py-2.5 font-semibold">Name</th>
            <th className="hidden px-4 py-2.5 font-semibold sm:table-cell">Username</th>
            <th className="hidden px-4 py-2.5 font-semibold md:table-cell">Email</th>
            <th className="px-4 py-2.5 font-semibold">Batch</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr
              key={student.user_id}
              className="border-b border-slate-800/50 transition-colors hover:bg-slate-900/60"
            >
              <td className="hidden px-4 py-3 text-center text-xs text-slate-500 sm:table-cell">
                #{student.user_id}
              </td>
              <td className="px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-100">
                    {student.firstName} {student.lastName}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 sm:hidden">
                    @{student.username}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 md:hidden sm:block hidden">
                    {student.email}
                  </p>
                </div>
              </td>
              <td className="hidden px-4 py-3 text-xs text-slate-400 sm:table-cell">
                @{student.username}
              </td>
              <td className="hidden px-4 py-3 text-xs text-slate-400 md:table-cell">
                {student.email}
              </td>
              <td className="px-4 py-3">
                <BatchBadge name={student.batchName} />
              </td>
              
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type StudentsTableContentProps = {
  orgId: string;
  search?: string;
};

type OrgStudentsResponse = Awaited<
  ReturnType<typeof AdminStudentsService.getStudentsByOrganization>
>;

const StudentsTableContent = ({ orgId, search }: StudentsTableContentProps) => {
  const [response, setResponse] = useState<OrgStudentsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    AdminStudentsService.getStudentsByOrganization(orgId, search)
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
        Loading students…
      </div>
    );
  }

  if (!response || ("error" in response && response.error)) {
    return (
      <AdminStateCard
        tone="danger"
        title="Failed to load students"
        description={response?.message ?? "Failed to load students"}
      />
    );
  }

  const students = response.data ?? [];
  const batchCount = new Set(students.map((s) => s.batchId).filter(Boolean)).size;
  const unassignedCount = students.filter((s) => !s.batchId).length;
  const hasSearch = Boolean(search?.trim());

  return (
    <>
      <AdminKpiGrid
        items={[
          {
            label: "Students",
            value: students.length,
            icon: <Users className="h-3.5 w-3.5 text-violet-400" />,
          },
          {
            label: "Batches",
            value: batchCount,
            icon: <Layers className="h-3.5 w-3.5 text-cyan-400" />,
          },
          {
            label: "Unassigned",
            value: unassignedCount,
            icon: <User className="h-3.5 w-3.5 text-amber-400" />,
          },
        ]}
      />

      {students.length === 0 ? (
        <AdminStateCard
          title={hasSearch ? "No matching students" : "No students found"}
          description={
            hasSearch
              ? "Try a different name, email, or username."
              : "No students are enrolled in this organization yet."
          }
          icon={<GraduationCap className="h-4 w-4 text-muted-foreground" />}
        />
      ) : (
        <Card className="border-slate-800/80 bg-slate-950/70">
          <CardContent className="p-0 pb-1">
            <OrgStudentTable students={students} />
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default StudentsTableContent;
