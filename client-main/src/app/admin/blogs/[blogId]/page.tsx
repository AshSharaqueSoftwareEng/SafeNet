"use client";

import AdminPageShell from "@/components/admin/AdminPageShell";
import AdminStateCard from "@/components/admin/AdminStateCard";
import AdminBlogDetail from "@/components/admin/AdminBlogDetail";
import { AdminBlogsService } from "@/services/admin-service/blogs.service";
import { BookOpenText, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";

type FromParam = "manage-blogs" | "admin-blogs" | "org";

const BACK_HREFS: Record<FromParam, string> = {
  "manage-blogs": "/admin/blogs/manage-blogs",
  "admin-blogs": "/admin/blogs/admin-blogs",
  "org": "/admin/blogs/manage-blogs",
};

type BlogResult = Awaited<ReturnType<typeof AdminBlogsService.getBlogById>>;

const AdminBlogDetailPage = () => {
  const params = useParams<{ blogId: string }>();
  const searchParams = useSearchParams();
  const blogId = params.blogId;
  const from = searchParams.get("from") ?? undefined;
  const orgSlug = searchParams.get("orgSlug") ?? undefined;

  const [result, setResult] = useState<BlogResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    AdminBlogsService.getBlogById(blogId)
      .then((res) => {
        if (active) setResult(res);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [blogId]);

  const fromParam = (["manage-blogs", "admin-blogs", "org"].includes(from ?? "")
    ? from
    : "manage-blogs") as FromParam;

  const backHref =
    fromParam === "org" && orgSlug
      ? `/admin/organization/${orgSlug}/manage/blogs`
      : BACK_HREFS[fromParam];

  if (isLoading) {
    return (
      <AdminPageShell title="Blog" icon={<BookOpenText className="h-4 w-4" />}>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading blog…
        </div>
      </AdminPageShell>
    );
  }

  if (!result || "error" in result) {
    return (
      <AdminPageShell
        title="Blog"
        icon={<BookOpenText className="h-4 w-4" />}
      >
        <AdminStateCard
          tone="danger"
          title="Failed to load blog"
          description={result?.message ?? "Failed to load blog"}
        />
      </AdminPageShell>
    );
  }

  const blog = result.data;

  return (
    <AdminPageShell
      title={blog.title ?? "Blog post"}
      description="Admin view — full content, metadata, and moderation actions."
      icon={<BookOpenText className="h-4 w-4" />}
    >
      <AdminBlogDetail
        blog={blog}
        backHref={backHref}
        editHref={`/admin/blogs/${blogId}/edit?from=${fromParam}${orgSlug ? `&orgSlug=${orgSlug}` : ""}`}
      />
    </AdminPageShell>
  );
};

export default AdminBlogDetailPage;
