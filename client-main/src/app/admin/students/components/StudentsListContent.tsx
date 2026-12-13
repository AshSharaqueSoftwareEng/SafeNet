"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Building2, Loader2, Users, UserX } from "lucide-react";
import AdminKpiGrid from "@/components/admin/AdminKpiGrid";
import AdminStateCard from "@/components/admin/AdminStateCard";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AdminStudentsService,
  type AdminStudentListItem,
} from "@/services/admin-service/students.service";
import { type StudentFilter } from "./StudentsFilterTabs";

type StudentsListContentProps = {
  search?: string;
  filter?: StudentFilter;
};

function fullName(s: AdminStudentListItem) {
  return `${s.firstName} ${s.lastName}`.trim();
}

function BatchBadge({ name, id }: { name?: string | null; id?: string | null }) {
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
  if (id) {
    return (
      <Badge
        variant="secondary"
        className="border border-slate-700 bg-slate-800/60 text-slate-400 text-[10px] font-medium"
      >
        Assigned
      </Badge>
    );
  }
  return <span className="text-xs text-slate-500">—</span>;
}

function StudentTable({
  students,
  showOrganization,
}: {
  students: AdminStudentListItem[];
  showOrganization: boolean;
}) {
  if (students.length === 0) {
    return (
      <p className="px-4 py-8 text-center text-xs text-slate-400">
        No students in this group.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-500">
            <th className="px-4 py-2.5 font-semibold">Name</th>
            <th className="hidden px-4 py-2.5 font-semibold sm:table-cell">Username</th>
            <th className="hidden px-4 py-2.5 font-semibold md:table-cell">Email</th>
            {showOrganization ? (
              <th className="hidden px-4 py-2.5 font-semibold lg:table-cell">Organization</th>
            ) : null}
            <th className="hidden px-4 py-2.5 font-semibold sm:table-cell">Batch</th>
            <th className="px-4 py-2.5 font-semibold text-right">View</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr
              key={student.user_id}
              className="group border-b border-slate-800/50 transition-colors hover:bg-slate-900/60"
            >
              <td className="px-4 py-3">
                <div>
                  <Link
                    href={`/admin/students/${student.user_id}`}
                    className="text-sm font-medium text-slate-100 hover:text-violet-300 transition-colors"
                  >
                    {fullName(student)}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500 sm:hidden">
                    @{student.username}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 md:hidden">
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
              {showOrganization ? (
                <td className="hidden px-4 py-3 lg:table-cell">
                  {student.organizationId && student.organizationName ? (
                    <Link
                      href={`/admin/organization/${student.organizationId}`}
                      className="text-xs font-medium text-violet-300 hover:text-violet-200 hover:underline transition-colors"
                    >
                      {student.organizationName}
                    </Link>
                  ) : (
                    <span className="text-xs text-slate-500">—</span>
                  )}
                </td>
              ) : null}
              <td className="hidden px-4 py-3 sm:table-cell">
                <BatchBadge
                  name={null}
                  id={student.batchId}
                />
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/admin/students/${student.user_id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-violet-400 opacity-0 group-hover:opacity-100 hover:text-violet-200 transition-all"
                >
                  Details
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SectionCard({
  title,
  description,
  count,
  countVariant,
  students,
  showOrganization,
}: {
  title: string;
  description: string;
  count: number;
  countVariant: "violet" | "amber";
  students: AdminStudentListItem[];
  showOrganization: boolean;
}) {
  const badgeClass =
    countVariant === "violet"
      ? "border border-violet-300/25 bg-violet-500/15 text-violet-100"
      : "border border-amber-300/25 bg-amber-500/15 text-amber-100";

  return (
    <Card className="border-slate-800/80 bg-slate-950/70">
      <CardHeader className="px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="text-sm font-semibold text-slate-100">
            {title}
          </CardTitle>
          <Badge variant="secondary" className={badgeClass}>
            {count}
          </Badge>
        </div>
        <CardDescription className="text-xs text-slate-400">
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0 pb-1">
        <StudentTable students={students} showOrganization={showOrganization} />
      </CardContent>
    </Card>
  );
}

type StudentsResponse = Awaited<
  ReturnType<typeof AdminStudentsService.getAllStudents>
>;

const StudentsListContent = ({ search, filter = "all" }: StudentsListContentProps) => {
  const [response, setResponse] = useState<StudentsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    AdminStudentsService.getAllStudents(search)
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
        Loading students…
      </div>
    );
  }

  if (!response || "error" in response) {
    return (
      <AdminStateCard
        tone="danger"
        title="Failed to load students"
        description={response?.message ?? "Failed to load students"}
      />
    );
  }

  const all = response.data ?? [];
  const withOrg = all.filter((s) => s.organizationId);
  const unassigned = all.filter((s) => !s.organizationId);
  const hasSearch = Boolean(search?.trim());


  const visibleAll = filter === "all" ? all : filter === "org" ? withOrg : unassigned;

  return (
    <>
      <AdminKpiGrid
        items={[
          {
            label: "Total students",
            value: all.length,
            icon: <Users className="h-3.5 w-3.5 text-muted-foreground" />,
          },
          {
            label: "With organization",
            value: withOrg.length,
            icon: <Building2 className="h-3.5 w-3.5 text-violet-400" />,
          },
          {
            label: "Unassigned",
            value: unassigned.length,
            icon: <UserX className="h-3.5 w-3.5 text-amber-400" />,
          },
        ]}
      />


      {visibleAll.length === 0 ? (
        <AdminStateCard
          title={hasSearch ? "No matching students" : "No students found"}
          description={
            hasSearch
              ? "Try a different name, email, or username."
              : "Students will appear here once they register or are enrolled."
          }
        />
      ) : filter === "all" ? (
        <div className="space-y-4">
          <SectionCard
            title="With organization"
            description="Students linked to an organization account"
            count={withOrg.length}
            countVariant="violet"
            students={withOrg}
            showOrganization
          />
          <SectionCard
            title="Unassigned"
            description="Students not linked to any organization"
            count={unassigned.length}
            countVariant="amber"
            students={unassigned}
            showOrganization={false}
          />
        </div>
      ) : (
        <Card className="border-slate-800/80 bg-slate-950/70">
          <CardContent className="p-0 pb-1">
            <StudentTable
              students={visibleAll}
              showOrganization={filter === "org"}
            />
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default StudentsListContent;
