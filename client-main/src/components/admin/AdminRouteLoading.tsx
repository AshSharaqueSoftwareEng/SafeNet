import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminPageLoading() {
  return (
    <section
      className="mx-auto w-full space-y-2.5 rounded-xl border border-slate-800/70 bg-linear-to-br from-slate-950 via-slate-950 to-slate-900/85 p-2.5 sm:space-y-3 sm:p-3"
      aria-busy
      aria-label="Loading page"
    >
      {/* Header skeleton */}
      <div className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-linear-to-r from-violet-500/10 via-transparent to-cyan-500/10 px-3 py-2">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 animate-pulse rounded-md bg-slate-800" />
          <div className="h-4 w-36 animate-pulse rounded-md bg-slate-800" />
          <div className="ml-1 hidden h-3 w-52 animate-pulse rounded-md bg-slate-800/50 sm:block" />
        </div>
      </div>

      <div className="space-y-3">
        {/* KPI chips */}
        <div className="flex flex-wrap gap-2">
          {([90, 76, 72] as const).map((w) => (
            <div
              key={w}
              className="h-8 animate-pulse rounded-lg border border-slate-800/80 bg-slate-900/60"
              style={{ width: w }}
            />
          ))}
        </div>

        {/* Primary content card */}
        <div className="space-y-3 rounded-xl border border-slate-800/70 bg-slate-900/50 p-4">
          <div className="h-4 w-1/3 animate-pulse rounded bg-slate-800/80" />
          <div className="space-y-2">
            <div className="h-3 w-full animate-pulse rounded bg-slate-800/60" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-slate-800/50" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-slate-800/40" />
          </div>
        </div>

        {/* Secondary content card */}
        <div className="space-y-3 rounded-xl border border-slate-800/70 bg-slate-900/50 p-4">
          <div className="h-4 w-1/4 animate-pulse rounded bg-slate-800/80" />
          <div className="space-y-2">
            <div className="h-3 w-full animate-pulse rounded bg-slate-800/60" />
            <div className="h-3 w-3/4 animate-pulse rounded bg-slate-800/40" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function AdminManageContentLoading() {
  return (
    <section className="space-y-3" aria-busy aria-label="Loading content">
      {/* Section header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="h-5 w-24 animate-pulse rounded-md bg-slate-800" />
        <div className="flex flex-wrap gap-2">
          {([80, 72, 68] as const).map((w) => (
            <div
              key={w}
              className="h-7 animate-pulse rounded-lg border border-slate-800/80 bg-slate-900/60"
              style={{ width: w }}
            />
          ))}
        </div>
      </div>

      {/* Card grid */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="space-y-2.5 rounded-xl border border-slate-800/70 bg-slate-900/50 p-3"
          >
            <div className="h-4 w-3/4 animate-pulse rounded bg-slate-800/80" />
            <div className="h-3 w-full animate-pulse rounded bg-slate-800/60" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-slate-800/50" />
            <div className="flex gap-1.5 pt-0.5">
              <div className="h-5 w-16 animate-pulse rounded bg-slate-800/60" />
              <div className="h-5 w-14 animate-pulse rounded bg-slate-800/50" />
            </div>
            <div className="h-7 w-full animate-pulse rounded-md bg-slate-800/40" />
          </div>
        ))}
      </div>
    </section>
  );
}

function AdminLoading({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center justify-center",
        compact ? "py-1" : "min-h-48 flex-1 py-12",
      )}
      aria-busy
      aria-label="Loading"
    >
      <Loader2
        className={cn(
          "animate-spin text-violet-400",
          compact ? "h-5 w-5" : "h-8 w-8",
        )}
      />
    </div>
  );
}

export default AdminLoading;
