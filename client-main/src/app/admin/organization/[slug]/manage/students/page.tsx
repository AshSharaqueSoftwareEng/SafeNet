import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import StudentsSearchBar from "@/app/admin/students/components/StudentsSearchBar";
import StudentsTableContent from "./components/StudentsTableContent";

type StudentPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ search?: string }>;
};

const TableLoading = () => (
  <div className="space-y-3">
    <div className="flex gap-2">
      {[1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-14 w-28 rounded-lg" />
      ))}
    </div>
    <Skeleton className="h-64 w-full rounded-lg" />
  </div>
);

const StudentPage = async ({ params, searchParams }: StudentPageProps) => {
  const { slug } = await params;
  const { search } = await searchParams;
  const query = search?.trim() || undefined;

  return (
    <section className="space-y-3">
      <header>
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Students
        </h2>
        <p className="text-xs text-muted-foreground">
          All enrolled students in this organization.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="relative max-w-md">
            <Skeleton className="h-9 w-full rounded-md" />
          </div>
        }
      >
        <StudentsSearchBar initialSearch={query ?? ""} />
      </Suspense>

      <Suspense key={query ?? ""} fallback={<TableLoading />}>
        <StudentsTableContent orgId={slug} search={query} />
      </Suspense>
    </section>
  );
};

export default StudentPage;
