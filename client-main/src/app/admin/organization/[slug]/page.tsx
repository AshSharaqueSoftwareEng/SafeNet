"use client";

import { AdminOrganizationService } from "@/services/admin-service/organization.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import AdminPageShell from "@/components/admin/AdminPageShell";
import AdminStateCard from "@/components/admin/AdminStateCard";
import AdminKpiGrid from "@/components/admin/AdminKpiGrid";
import {
  Building2,
  CalendarDays,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  UserCircle2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type OrgResponse = Awaited<
  ReturnType<typeof AdminOrganizationService.getOrganizationById>
>;

const toLabelValue = (value?: string | null) => {
  if (!value || value.trim().length === 0) {
    return "Not provided";
  }
  return value;
};

const toDateLabel = (value?: string | null) => {
  if (!value) return "Not provided";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("en-LK", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(date);
};

const SingleOrganizationPage = () => {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [response, setResponse] = useState<OrgResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    AdminOrganizationService.getOrganizationById(slug)
      .then((res) => {
        if (active) setResponse(res);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <AdminPageShell
        title="Organization Details"
        description="Profile overview and operational details for admin use."
        icon={<Building2 className="h-4 w-4" />}
      >
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading organization…
        </div>
      </AdminPageShell>
    );
  }

  if (!response || response.error) {
    return (
      <AdminPageShell
        title="Organization Details"
        description="Profile overview and operational details for admin use."
        icon={<Building2 className="h-4 w-4" />}
      >
        <AdminStateCard
          tone="danger"
          title="Failed to load organization"
          description={response?.message ?? "Failed to load organization"}
        />
      </AdminPageShell>
    );
  }

  const organization = response.data;
  const website = organization.website?.trim()
    ? organization.website.startsWith("http")
      ? organization.website
      : `https://${organization.website}`
    : null;

  const focusAreas = [
    organization.coreFocus1,
    organization.coreFocus2,
    organization.coreFocus3,
  ].filter((focus) => focus && focus.trim().length > 0);

  const statusTone =
    organization.status === "Active"
      ? "border-emerald-300/35 bg-emerald-500/20 text-emerald-100 shadow-[0_0_0_1px_rgba(16,185,129,0.12)]"
      : "border-amber-300/35 bg-amber-500/20 text-amber-100 shadow-[0_0_0_1px_rgba(245,158,11,0.12)]";

  return (
    <AdminPageShell
      title={toLabelValue(organization.organizationName || organization.name)}
      description="Profile overview and operational details for admin use."
      icon={<Building2 className="h-4 w-4" />}
      actions={
        <>
          {website ? (
            <Button
              asChild
              variant="outline"
              className="w-full border-slate-700/80 bg-slate-900/60 text-slate-100 hover:bg-slate-800/80 sm:w-auto"
            >
              <Link href={website} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                Visit Website
              </Link>
            </Button>
          ) : null}
          <Button asChild className="w-full bg-violet-600 text-white shadow-lg shadow-violet-900/50 hover:bg-violet-500 sm:w-auto">
            <Link href={`/admin/organization/${slug}/manage`}>
              <ShieldCheck className="mr-2 h-4 w-4" />
              Manage Organization
            </Link>
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge className={`border ${statusTone}`}>{organization.status}</Badge>
        <Badge
          variant="secondary"
          className="border border-violet-300/20 bg-violet-500/15 text-violet-100"
        >
          {organization.organizationType}
        </Badge>
      </div>
      <AdminKpiGrid
        items={[
          { label: "Org ID", value: organization.id },
          { label: "Username", value: toLabelValue(organization.username) },
          { label: "Joined", value: toDateLabel(organization.joinedDate) },
          { label: "Founded", value: toDateLabel(organization.foundedDate) },
        ]}
      />

      <div className="grid gap-3 xl:grid-cols-[1.45fr_1fr]">
        <Card className="border-slate-800/80 bg-slate-950/70 backdrop-blur-sm">
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-sm font-semibold text-slate-100">Organization Profile</CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Core business identity and public-facing summary
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 px-4 pb-4">
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2.5">
              <p className="text-sm leading-relaxed text-slate-300">
                {toLabelValue(organization.details)}
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
                <p className="text-xs uppercase tracking-wide text-slate-400">Display Name</p>
                <p className="text-sm font-medium text-slate-100">{toLabelValue(organization.name)}</p>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
                <p className="text-xs uppercase tracking-wide text-slate-400">Theme</p>
                <p className="text-sm font-medium text-slate-100">{toLabelValue(organization.theme)}</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs uppercase tracking-wide text-slate-400">Core Focus Areas</p>
              <div className="flex flex-wrap gap-1.5">
                {focusAreas.length > 0 ? (
                  focusAreas.map((focus) => (
                    <Badge
                      key={focus}
                      variant="secondary"
                      className="border border-cyan-300/25 bg-cyan-500/15 px-2 py-0.5 text-xs text-cyan-100"
                    >
                      {focus}
                    </Badge>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">Not provided</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-800/80 bg-slate-950/70 backdrop-blur-sm">
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-sm font-semibold text-slate-100">Contact & Access</CardTitle>
            <CardDescription className="text-xs text-slate-400">
              Communication endpoints and platform account details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-1.5 px-4 pb-4">
            <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
              <Mail className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
              <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                <p className="text-xs uppercase tracking-wide text-slate-400">Email</p>
                <p className="break-all text-xs font-medium text-slate-100">{toLabelValue(organization.email)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
              <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                <p className="text-xs uppercase tracking-wide text-slate-400">Phone</p>
                <p className="break-all text-xs font-medium text-slate-100">{toLabelValue(organization.phone || organization.contactNumber)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
              <Globe className="h-3.5 w-3.5 shrink-0 text-violet-300" />
              <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                <p className="text-xs uppercase tracking-wide text-slate-400">Website</p>
                {website ? (
                  <Link href={website} target="_blank" rel="noopener noreferrer" className="break-all text-xs font-medium text-violet-200 hover:underline">
                    {organization.website}
                  </Link>
                ) : (
                  <p className="text-xs font-medium text-slate-400">Not provided</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
              <UserCircle2 className="h-3.5 w-3.5 shrink-0 text-fuchsia-300" />
              <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                <p className="text-xs uppercase tracking-wide text-slate-400">Username</p>
                <p className="break-all text-xs font-medium text-slate-100">{toLabelValue(organization.username)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
              <CalendarDays className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                <p className="text-xs uppercase tracking-wide text-slate-400">Lifecycle</p>
                <div className="text-right">
                  <p className="text-xs font-medium text-slate-100">Founded {toDateLabel(organization.foundedDate)}</p>
                  <p className="text-xs text-slate-400">Joined {toDateLabel(organization.joinedDate)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminPageShell>
  );
};

export default SingleOrganizationPage