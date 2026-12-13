"use client";

import AdminPageShell from "@/components/admin/AdminPageShell";
import AdminStateCard from "@/components/admin/AdminStateCard";
import AdminBlogEditForm from "./AdminBlogEditForm";
import { AdminBlogsService } from "@/services/admin-service/blogs.service";
import { Pencil, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";

type BlogResult = Awaited<ReturnType<typeof AdminBlogsService.getBlogById>>;

const AdminBlogEditPage = () => {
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

  if (isLoading) {
    return (
      <AdminPageShell title="Edit Blog" icon={<Pencil className="h-4 w-4" />}>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading blog…
        </div>
      </AdminPageShell>
    );
  }

  if (!result || "error" in result) {
    return (
      <AdminPageShell title="Edit Blog" icon={<Pencil className="h-4 w-4" />}>
        <AdminStateCard
          tone="danger"
          title="Failed to load blog"
          description={result?.message ?? "Failed to load blog"}
        />
      </AdminPageShell>
    );
  }

  const blog = result.data;
  const backHref = `/admin/blogs/${blogId}?from=${from ?? "manage-blogs"}${orgSlug ? `&orgSlug=${orgSlug}` : ""}`;

  return (
    <AdminPageShell
      title="Edit Blog"
      description="Update the blog post details below."
      icon={<Pencil className="h-4 w-4" />}
    >
      <AdminBlogEditForm blog={blog} backHref={backHref} />
    </AdminPageShell>
  );
};

export default AdminBlogEditPage;
