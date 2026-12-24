"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, FileText, ShieldCheck, UserCheck, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export type ManageMenuItem = {
  label: string;
  icon: "shield" | "users" | "user-check" | "file-text" | "book-open";
  href?: string;
};

const iconMap = {
  shield: ShieldCheck,
  users: Users,
  "user-check": UserCheck,
  "file-text": FileText,
  "book-open": BookOpen,
} as const;

const normalizePath = (path: string) =>
  path.endsWith("/") && path.length > 1 ? path.slice(0, -1) : path;

const isPathActive = (pathname: string, targetUrl: string) => {
  const normalizedPathname = normalizePath(pathname);
  const normalizedTarget = normalizePath(targetUrl);

  return (
    normalizedPathname === normalizedTarget ||
    normalizedPathname.startsWith(`${normalizedTarget}/`)
  );
};

const ManageSectionNav = ({
  availableItems,
}: {
  availableItems: ManageMenuItem[];
}) => {
  const pathname = usePathname();

  return (
    <nav aria-label="Organization management sections" className="flex flex-wrap items-center gap-1 border-b border-border pb-1.5 mb-0.5">
      {availableItems.map((item) => {
        const isActive = item.href ? isPathActive(pathname, item.href) : false;
        const Icon = iconMap[item.icon];

        return (
          <Link
            key={item.label}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
              isActive
                ? "border-violet-400/35 bg-violet-500/15 text-violet-100"
                : "border-transparent text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground",
            )}
            href={item.href ?? "#"}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default ManageSectionNav;
