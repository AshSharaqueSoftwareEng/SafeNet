import { Suspense } from "react";
import { Building2 } from "lucide-react";
import AdminPageShell from "@/components/admin/AdminPageShell";
import { Skeleton } from "@/components/ui/skeleton";
import OrganizationSearchBar from "./components/OrganizationSearchBar";
import OrganizationCardsLoading from "./components/OrganizationCardsLoading";
import OrganizationCardsContent from "./components/OrganizationCardsContent";
import OrganizationStatusFilter from "./components/OrganizationStatusFilter";

type OrganizationsPageProps = {
  searchParams: Promise<{ search?: string; status?: string }>;
};

const OrganizationsPage = async ({ searchParams }: OrganizationsPageProps) => {
  const { search, status } = await searchParams;
  const query = search?.trim() || undefined;
  const statusFilter = status?.trim() || "all";

  return (
    <AdminPageShell
      title="Organizations"
      description="Manage organization accounts, profile data, and admin access."
      icon={<Building2 className="h-4 w-4" />}
    >
      {/* Toolbar: search + status filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Suspense fallback={<Skeleton className="h-9 w-64 rounded-md" />}>
          <OrganizationSearchBar initialSearch={query ?? ""} />
        </Suspense>
        <OrganizationStatusFilter
          currentSearch={query}
          currentStatus={statusFilter}
        />
      </div>

      <Suspense
        key={`${query ?? ""}:${statusFilter}`}
        fallback={<OrganizationCardsLoading />}
      >
        <OrganizationCardsContent search={query} status={statusFilter} />
      </Suspense>
    </AdminPageShell>
  );
};

export default OrganizationsPage;
