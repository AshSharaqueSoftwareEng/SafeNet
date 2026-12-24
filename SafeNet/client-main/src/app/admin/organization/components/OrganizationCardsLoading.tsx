"use client";

import { Skeleton } from "@/components/ui/skeleton";

function OrganizationCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-slate-950/90">
      {/* Stripe */}
      <Skeleton className="h-0.75 w-full rounded-none" />

      {/* Header */}
      <div className="bg-linear-to-br from-slate-900 via-slate-900/95 to-violet-950/15 px-5 pb-4 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />
            <div className="space-y-1.5 pt-0.5">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <div className="mt-3 flex items-center gap-2">
          <Skeleton className="h-6 w-28 rounded-md" />
          <Skeleton className="h-3.5 w-20" />
        </div>
      </div>

      <div className="mx-5 border-t border-slate-800/60" />

      {/* Core focus */}
      <div className="px-5 pb-2 pt-3">
        <Skeleton className="mb-1.5 h-3 w-20" />
        <div className="flex gap-1.5">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      </div>

      {/* Description */}
      <div className="px-5 pb-3 pt-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="mt-1.5 h-3 w-4/5" />
      </div>

      <div className="mx-5 border-t border-slate-800/60" />

      {/* Contacts */}
      <div className="flex-1 space-y-2 px-5 py-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <Skeleton className="h-6 w-6 shrink-0 rounded-md" />
            <Skeleton className="h-3 w-40" />
          </div>
        ))}
      </div>

      <div className="mx-5 border-t border-slate-800/60" />

      {/* Button */}
      <div className="px-5 py-3.5">
        <Skeleton className="h-9 w-full rounded-md" />
      </div>
    </div>
  );
}

const OrganizationCardsLoading = () => {
  return (
    <>
      {/* KPI skeletons */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-4"
          >
            <Skeleton className="h-8 w-8 rounded-lg" />
            <div className="mt-3">
              <Skeleton className="h-7 w-10" />
              <Skeleton className="mt-1.5 h-3 w-28" />
            </div>
          </div>
        ))}
      </div>

      {/* Result count skeleton */}
      <Skeleton className="h-3.5 w-36" />

      {/* Card skeletons */}
      <ul
        className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,24rem),1fr))] gap-3 sm:gap-4 md:gap-5"
        aria-busy
        aria-label="Loading organizations"
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <li key={index} className="h-full">
            <OrganizationCardSkeleton />
          </li>
        ))}
      </ul>
    </>
  );
};

export default OrganizationCardsLoading;
