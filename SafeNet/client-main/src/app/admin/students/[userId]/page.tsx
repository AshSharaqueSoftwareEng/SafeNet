"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  ExternalLink,
  GraduationCap,
  Hash,
  Loader2,
  Mail,
  Settings2,
  UserCircle2,
  Users,
} from "lucide-react";
import AdminPageShell from "@/components/admin/AdminPageShell";
import AdminStateCard from "@/components/admin/AdminStateCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AdminStudentsService } from "@/services/admin-service/students.service";

type StudentResponse = Awaited<
  ReturnType<typeof AdminStudentsService.getStudentById>
>;

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
      <span className="shrink-0 text-slate-400">{icon}</span>
      <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
        <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
        <div className="min-w-0 text-right">{value}</div>
      </div>
    </div>
  );
}

const StudentDetailPage = () => {
  const params = useParams<{ userId: string }>();
  const parsedId = parseInt(params.userId, 10);
  const [response, setResponse] = useState<StudentResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (Number.isNaN(parsedId)) {
      setIsLoading(false);
      return;
    }
    let active = true;
    AdminStudentsService.getStudentById(parsedId)
      .then((res) => {
        if (active) setResponse(res);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [parsedId]);

  if (Number.isNaN(parsedId)) {
    return (
      <AdminPageShell
        title="Student"
        description="Student profile and organization membership."
        icon={<Users className="h-4 w-4" />}
      >
        <AdminStateCard
          tone="danger"
          title="Invalid student id"
          description="The URL does not contain a valid student identifier."
        />
      </AdminPageShell>
    );
  }

  if (isLoading) {
    return (
      <AdminPageShell
        title="Student"
        description="Student profile and organization membership."
        icon={<Users className="h-4 w-4" />}
      >
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading student…
        </div>
      </AdminPageShell>
    );
  }

  if (!response || "error" in response) {
    return (
      <AdminPageShell
        title="Student"
        description="Student profile and organization membership."
        icon={<Users className="h-4 w-4" />}
      >
        <AdminStateCard
          tone="danger"
          title="Failed to load student"
          description={response?.message ?? "Failed to load student"}
        />
      </AdminPageShell>
    );
  }

  const student = response.data;
  const fullName = `${student.firstName} ${student.lastName}`.trim();
  const initials = `${student.firstName?.[0] ?? ""}${student.lastName?.[0] ?? ""}`.toUpperCase();
  const hasOrg = Boolean(student.organizationId && student.organizationName);

  return (
    <AdminPageShell
      title={fullName || "Student"}
      description="Student profile and platform enrollment details."
      icon={<Users className="h-4 w-4" />}
      actions={
        <Button
          asChild
          variant="outline"
          size="sm"
          className="w-full border-slate-700/80 bg-slate-900/60 text-slate-100 hover:bg-slate-800/80 sm:w-auto"
        >
          <Link href="/admin/students">
            <ArrowLeft className="mr-2 h-3.5 w-3.5" />
            Back to students
          </Link>
        </Button>
      }
    >
      {/* Identity hero row */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-800/80 bg-slate-900/50 px-4 py-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-violet-400/30 bg-violet-500/20 text-sm font-bold text-violet-200 select-none">
          {initials || <UserCircle2 className="h-5 w-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-slate-100 leading-tight">{fullName}</p>
          <p className="text-xs text-slate-400">@{student.username}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge
            variant="secondary"
            className="border border-violet-300/25 bg-violet-500/15 text-violet-100 text-[10px]"
          >
            {student.role}
          </Badge>
          {hasOrg ? (
            <Badge
              variant="secondary"
              className="border border-emerald-300/25 bg-emerald-500/15 text-emerald-100 text-[10px]"
            >
              Organization member
            </Badge>
          ) : (
            <Badge
              variant="secondary"
              className="border border-amber-300/25 bg-amber-500/15 text-amber-100 text-[10px]"
            >
              Unassigned
            </Badge>
          )}
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.45fr_1fr]">
        {/* Profile card */}
        <Card className="border-slate-800/80 bg-slate-950/70 backdrop-blur-sm">
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-sm font-semibold text-slate-100">
              Account identity
            </CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Core credentials and contact details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-1.5 px-4 pb-4">
            <InfoRow
              icon={<GraduationCap className="h-3.5 w-3.5 text-violet-300" />}
              label="Full name"
              value={
                <p className="text-xs font-medium text-slate-100">{fullName}</p>
              }
            />
            <InfoRow
              icon={<Mail className="h-3.5 w-3.5 text-cyan-300" />}
              label="Email"
              value={
                <p className="break-all text-xs font-medium text-slate-100">
                  {student.email}
                </p>
              }
            />
            <InfoRow
              icon={<UserCircle2 className="h-3.5 w-3.5 text-fuchsia-300" />}
              label="Username"
              value={
                <p className="break-all text-xs font-medium text-slate-100">
                  @{student.username}
                </p>
              }
            />
            <InfoRow
              icon={<Hash className="h-3.5 w-3.5 text-slate-400" />}
              label="User ID"
              value={
                <p className="text-xs font-mono font-medium text-slate-300">
                  {student.user_id}
                </p>
              }
            />
          </CardContent>
        </Card>

        {/* Enrollment card */}
        <Card className="border-slate-800/80 bg-slate-950/70 backdrop-blur-sm">
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-sm font-semibold text-slate-100">
              Enrollment
            </CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Organization membership and batch grouping
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 px-4 pb-4">
            <InfoRow
              icon={<Building2 className="h-3.5 w-3.5 text-emerald-300" />}
              label="Organization"
              value={
                hasOrg ? (
                  <Link
                    href={`/admin/organization/${student.organizationId}`}
                    className="text-xs font-medium text-violet-200 hover:underline"
                  >
                    {student.organizationName}
                  </Link>
                ) : (
                  <p className="text-xs font-medium text-slate-500">Not assigned</p>
                )
              }
            />

            <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2.5">
              <p className="text-xs uppercase tracking-wide text-slate-500">Batch</p>
              {student.batchName ? (
                <p className="mt-1 text-sm font-semibold text-violet-200">
                  {student.batchName}
                </p>
              ) : (
                <p className="mt-1 text-sm font-medium text-slate-400">
                  {student.batchId ? "Assigned (name unavailable)" : "Not assigned"}
                </p>
              )}
              {student.batchId ? (
                <p className="mt-0.5 font-mono text-[10px] text-slate-600">
                  {student.batchId}
                </p>
              ) : null}
            </div>

            {hasOrg ? (
              <div className="flex flex-col gap-1.5 pt-1">
                <Button
                  asChild
                  size="sm"
                  className="w-full bg-violet-600 text-white hover:bg-violet-500 shadow-sm shadow-violet-900/40"
                >
                  <Link href={`/admin/organization/${student.organizationId}/manage`}>
                    <Settings2 className="mr-2 h-3.5 w-3.5" />
                    Manage organization
                  </Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="w-full border-slate-700/80 bg-slate-900/60 text-slate-200 hover:bg-slate-800"
                >
                  <Link href={`/admin/organization/${student.organizationId}`}>
                    <ExternalLink className="mr-2 h-3.5 w-3.5" />
                    View organization profile
                  </Link>
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </AdminPageShell>
  );
};

export default StudentDetailPage;
