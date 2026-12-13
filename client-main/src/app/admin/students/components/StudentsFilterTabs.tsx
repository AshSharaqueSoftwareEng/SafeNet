"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/utils";
import { Building2, Users, UserX } from "lucide-react";

export type StudentFilter = "all" | "org" | "unassigned";

const TABS: { id: StudentFilter; label: string; icon: React.ElementType }[] = [
  { id: "all", label: "All students", icon: Users },
  { id: "org", label: "With organization", icon: Building2 },
  { id: "unassigned", label: "Unassigned", icon: UserX },
];

type StudentsFilterTabsProps = {
  active: StudentFilter;
  counts: { all: number; org: number; unassigned: number };
};

const StudentsFilterTabs = ({ active, counts }: StudentsFilterTabsProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const navigate = (filter: StudentFilter) => {
    const params = new URLSearchParams(searchParams.toString());
    if (filter === "all") {
      params.delete("filter");
    } else {
      params.set("filter", filter);
    }
    const qs = params.toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    });
  };

  return (
    <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter students">
      {TABS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            role="tab"
            aria-selected={isActive}
            onClick={() => navigate(id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
              isActive
                ? "border-violet-500/60 bg-violet-500/20 text-violet-100"
                : "border-slate-700/70 bg-slate-900/50 text-slate-400 hover:border-slate-600 hover:text-slate-200",
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
            <span
              className={cn(
                "ml-0.5 rounded px-1 py-0.5 text-[10px] font-semibold leading-none",
                isActive
                  ? "bg-violet-500/30 text-violet-100"
                  : "bg-slate-800 text-slate-300",
              )}
            >
              {counts[id]}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default StudentsFilterTabs;
