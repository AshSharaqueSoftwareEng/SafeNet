import { Suspense } from "react";
import { Users } from "lucide-react";
import AdminPageShell from "@/components/admin/AdminPageShell";
import { Skeleton } from "@/components/ui/skeleton";
import StudentsSearchBar from "./components/StudentsSearchBar";
import StudentsListContent from "./components/StudentsListContent";
import { type StudentFilter } from "./components/StudentsFilterTabs";

type StudentsPageProps = {
  searchParams: Promise<{ search?: string; filter?: string }>;
};

const VALID_FILTERS: StudentFilter[] = ["all", "org", "unassigned"];

function toFilter(raw?: string): StudentFilter {
  return VALID_FILTERS.includes(raw as StudentFilter)
    ? (raw as StudentFilter)
    : "all";
}

const StudentsListLoading = () => (
  <div className="space-y-4">
    <div className="flex flex-wrap gap-2">
      {[1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-8 w-32 rounded-md" />
      ))}
    </div>
    <div className="flex flex-wrap gap-2">
      {[1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-7 w-36 rounded-md" />
      ))}
    </div>
    <Skeleton className="h-56 w-full rounded-lg" />
    <Skeleton className="h-40 w-full rounded-lg" />
  </div>
);

const StudentsPage = async ({ searchParams }: StudentsPageProps) => {
  const { search, filter: rawFilter } = await searchParams;
  const query = search?.trim() || undefined;
  const filter = toFilter(rawFilter);

  return (
    <AdminPageShell
      title="Students"
      description="All registered students across the platform, grouped by organization membership."
      icon={<Users className="h-4 w-4" />}
    >
      <Suspense
        fallback={
          <div className="relative max-w-md">
            <Skeleton className="h-9 w-full rounded-md" />
          </div>
        }
      >
        <StudentsSearchBar initialSearch={query ?? ""} />
      </Suspense>
      <Suspense key={`${query ?? ""}:${filter}`} fallback={<StudentsListLoading />}>
        <StudentsListContent search={query} filter={filter} />
      </Suspense>
    </AdminPageShell>
  );
};

export default StudentsPage;
