import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Globe,
  Mail,
  Phone,
  ArrowUpRight,
  Calendar,
  CalendarClock,
  Building2,
  Target,
} from "lucide-react";

type OrganizationStatus = "Active" | "Inactive";

type OrganizationCardProps = {
  name: string;
  id: string;
  description: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  status: OrganizationStatus;
  organizationType: string | null;
  foundedDate: string | null;
  joinedDate: string | null;
  coreFocus1: string | null;
  coreFocus2: string | null;
  coreFocus3: string | null;
  username: string | null;
};

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function getColorIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) & 0xffffffff;
  }
  return Math.abs(hash) % AVATAR_COLORS.length;
}

const AVATAR_COLORS = [
  { bg: "bg-violet-500/20", text: "text-violet-300", border: "border-violet-500/40" },
  { bg: "bg-blue-500/20", text: "text-blue-300", border: "border-blue-500/40" },
  { bg: "bg-cyan-500/20", text: "text-cyan-300", border: "border-cyan-500/40" },
  { bg: "bg-indigo-500/20", text: "text-indigo-300", border: "border-indigo-500/40" },
  { bg: "bg-rose-500/20", text: "text-rose-300", border: "border-rose-500/40" },
  { bg: "bg-teal-500/20", text: "text-teal-300", border: "border-teal-500/40" },
  { bg: "bg-sky-500/20", text: "text-sky-300", border: "border-sky-500/40" },
  { bg: "bg-amber-500/20", text: "text-amber-300", border: "border-amber-500/40" },
];

const statusConfig: Record<OrganizationStatus, { badge: string; dot: string; stripe: string }> = {
  Active: {
    badge: "border-emerald-400/40 bg-emerald-500/10 text-emerald-300",
    dot: "bg-emerald-400 shadow-[0_0_6px_2px_rgba(52,211,153,0.5)]",
    stripe: "from-emerald-500/80 via-emerald-400/30 to-transparent",
  },
  Inactive: {
    badge: "border-amber-400/40 bg-amber-500/10 text-amber-300",
    dot: "bg-amber-400 shadow-[0_0_6px_2px_rgba(251,191,36,0.45)]",
    stripe: "from-amber-500/80 via-amber-400/30 to-transparent",
  },
};

function formatDate(dateStr: string | null): string | null {
  if (!dateStr?.trim()) return null;
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short" });
  } catch {
    return null;
  }
}

const OrganizationCard = ({
  name,
  id,
  description,
  website,
  phone,
  email,
  status,
  organizationType,
  foundedDate,
  joinedDate,
  coreFocus1,
  coreFocus2,
  coreFocus3,
  username,
}: OrganizationCardProps) => {
  const initials = getInitials(name);
  const avatarColor = AVATAR_COLORS[getColorIndex(name)];
  const cfg = statusConfig[status];

  const focuses = [coreFocus1, coreFocus2, coreFocus3].filter(
    (f): f is string => Boolean(f?.trim()),
  );
  const formattedFounded = formatDate(foundedDate);
  const formattedJoined = formatDate(joinedDate);

  const contactItems = [
    { icon: Mail, value: email?.trim() || null, label: "Email", href: email ? `mailto:${email}` : null, external: false },
    { icon: Globe, value: website?.trim() || null, label: "Website", href: website?.trim() || null, external: true },
    { icon: Phone, value: phone?.trim() || null, label: "Phone", href: phone ? `tel:${phone}` : null, external: false },
  ].filter(({ value }) => value !== null);

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-slate-950/90 transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/30 hover:shadow-2xl hover:shadow-violet-950/40">
      {/* Status accent stripe */}
      <div className={`h-0.75 w-full bg-linear-to-r ${cfg.stripe}`} />

      {/* ── HEADER ── */}
      <div className="relative bg-linear-to-br from-slate-900 via-slate-900/95 to-violet-950/15 px-5 pb-4 pt-4">
        <div className="flex items-start justify-between gap-3">
          {/* Avatar + identity */}
          <div className="flex min-w-0 items-start gap-3.5">
            <div
              className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 text-sm font-bold tracking-tight ${avatarColor.bg} ${avatarColor.text} ${avatarColor.border}`}
            >
              {initials}
              {status === "Active" && (
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-slate-900 bg-emerald-400 shadow-[0_0_5px_1px_rgba(52,211,153,0.6)]" />
              )}
            </div>
            <div className="min-w-0 pt-0.5">
              <h3 className="truncate text-sm font-semibold leading-snug text-slate-100">
                {name}
              </h3>
              {username?.trim() ? (
                <p className="mt-0.5 font-mono text-[11px] text-slate-500">@{username}</p>
              ) : null}
            </div>
          </div>

          {/* Status badge */}
          <Badge
            className={`flex shrink-0 items-center gap-1.5 border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${cfg.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${cfg.dot}`} />
            {status}
          </Badge>
        </div>

        {/* Type + Founded */}
        {(organizationType?.trim() || formattedFounded) ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {organizationType?.trim() ? (
              <div className="flex items-center gap-1.5 rounded-md border border-slate-700/60 bg-slate-800/50 px-2.5 py-0.5">
                <Building2 className="h-3 w-3 text-violet-400" />
                <span className="text-[11px] font-medium text-slate-300">{organizationType}</span>
              </div>
            ) : null}
            {formattedFounded ? (
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <Calendar className="h-3 w-3" />
                <span>Est. {formattedFounded}</span>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="mx-5 border-t border-slate-800/60" />

      {/* ── CORE FOCUS AREAS ── */}
      {focuses.length > 0 ? (
        <div className="px-5 pb-2 pt-3">
          <div className="mb-1.5 flex items-center gap-1.5">
            <Target className="h-3 w-3 text-slate-500" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Core Focus
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {focuses.map((focus, i) => (
              <span
                key={i}
                className="inline-flex items-center rounded-full border border-violet-500/25 bg-violet-500/10 px-2.5 py-0.5 text-[11px] font-medium text-violet-300"
              >
                {focus}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {/* ── DESCRIPTION ── */}
      <div className={`px-5 pb-3 ${focuses.length > 0 ? "pt-2" : "pt-3"}`}>
        <p className="line-clamp-2 text-[12px] leading-relaxed text-slate-400">
          {description?.trim() || "No description provided for this organization."}
        </p>
      </div>

      <div className="mx-5 border-t border-slate-800/60" />

      {/* ── CONTACT INFO ── */}
      <div className="flex-1 px-5 py-3">
        <div className="space-y-2">
          {contactItems.length > 0 ? (
            contactItems.map(({ icon: Icon, value, label, href, external }) => (
              <div key={label} className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-700/60 bg-slate-800/50">
                  <Icon className="h-3 w-3 text-slate-400" />
                </div>
                {href ? (
                  <a
                    href={href}
                    className="min-w-0 truncate text-[12px] text-slate-300 transition-colors hover:text-violet-300"
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                  >
                    {value}
                  </a>
                ) : (
                  <span className="min-w-0 truncate text-[12px] text-slate-300">{value}</span>
                )}
              </div>
            ))
          ) : (
            <p className="text-[12px] italic text-slate-600">No contact information on file.</p>
          )}

          {formattedJoined ? (
            <div className="flex items-center gap-2.5">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-700/60 bg-slate-800/50">
                <CalendarClock className="h-3 w-3 text-slate-400" />
              </div>
              <span className="text-[12px] text-slate-500">Member since {formattedJoined}</span>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mx-5 border-t border-slate-800/60" />

      {/* ── ACTION ── */}
      <div className="px-5 py-3.5">
        <Link href={`/admin/organization/${id}`} className="block">
          <Button
            size="sm"
            className="h-9 w-full gap-1.5 bg-violet-600/90 text-[13px] font-medium text-white transition-all hover:bg-violet-500 hover:shadow-lg hover:shadow-violet-900/40 active:scale-[0.98]"
          >
            View Organization
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default OrganizationCard;
