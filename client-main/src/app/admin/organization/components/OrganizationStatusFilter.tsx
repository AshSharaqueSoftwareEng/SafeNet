import Link from "next/link";

type Tab = { label: string; value: string };

const TABS: Tab[] = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

type OrganizationStatusFilterProps = {
  currentSearch?: string;
  currentStatus: string;
};

const OrganizationStatusFilter = ({
  currentSearch,
  currentStatus,
}: OrganizationStatusFilterProps) => {
  const buildHref = (tabValue: string) => {
    const params = new URLSearchParams();
    if (currentSearch?.trim()) params.set("search", currentSearch.trim());
    if (tabValue !== "all") params.set("status", tabValue);
    const qs = params.toString();
    return qs ? `/admin/organization?${qs}` : "/admin/organization";
  };

  const active = currentStatus || "all";

  return (
    <div className="flex items-center gap-1 rounded-lg border border-slate-800/80 bg-slate-900/60 p-1">
      {TABS.map(({ label, value }) => {
        const isActive = active === value;
        return (
          <Link
            key={value}
            href={buildHref(value)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              isActive
                ? "bg-violet-600 text-white shadow-sm"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
};

export default OrganizationStatusFilter;
