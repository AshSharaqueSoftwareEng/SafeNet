import { Suspense } from "react";
import AdminLoading from "@/components/admin/AdminRouteLoading";
import ManageSectionNav from "./ManageSectionNav";
import ManageOrgTitle from "./ManageOrgTitle";
import type { ManageMenuItem } from "./ManageSectionNav";

const OrganizationManageLayout = async ({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) => {
  const { slug } = await params;

  const availableItems: ManageMenuItem[] = [
    {
      label: "Admin",
      icon: "shield",
      href: `/admin/organization/${slug}/manage/admin`,
    },
    {
      label: "Blogs",
      icon: "book-open",
      href: `/admin/organization/${slug}/manage/blogs`,
    },
    {
      label: "Quizzes",
      icon: "file-text",
      href: `/admin/organization/${slug}/manage/quiz`,
    },
    {
      label: "Students",
      icon: "users",
      href: `/admin/organization/${slug}/manage/students`,
    },
    {
      label: "Supervisors",
      icon: "user-check",
      href: `/admin/organization/${slug}/manage/supervisors`,
    },
  ];


  return (
    <section className="space-y-2 h-full flex flex-col">
      <Suspense
        fallback={
          <header>
            <AdminLoading compact />
          </header>
        }
      >
        <ManageOrgTitle slug={slug} />
      </Suspense>

      <div className="rounded-xl border bg-card p-1.5 shadow-sm h-full flex-1 min-h-0 flex flex-col">
        <ManageSectionNav
          availableItems={availableItems}
        />

        <div className="px-2 py-3 flex-1 min-h-0 overflow-y-auto">
          {children}
        </div>
      </div>
    </section>
  );
};

export default OrganizationManageLayout;
