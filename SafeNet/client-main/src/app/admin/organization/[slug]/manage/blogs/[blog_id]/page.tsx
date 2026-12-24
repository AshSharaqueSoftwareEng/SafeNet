"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import AdminStateCard from "@/components/admin/AdminStateCard";
import AdminBlogDetail from "@/components/admin/AdminBlogDetail";
import { AdminBlogsService } from "@/services/admin-service/blogs.service";

type BlogResult = Awaited<ReturnType<typeof AdminBlogsService.getBlogById>>;

const BlogDetailPage = () => {
  const params = useParams<{ slug: string; blog_id: string }>();
  const { slug, blog_id } = params;
  const [blogsResponse, setBlogsResponse] = useState<BlogResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    AdminBlogsService.getBlogById(blog_id)
      .then((res) => {
        if (active) setBlogsResponse(res);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [blog_id]);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading blog…
      </div>
    );
  }

  if (!blogsResponse || "error" in blogsResponse) {
    return (
      <AdminStateCard
        tone="danger"
        title="Failed to load blog"
        description={blogsResponse?.message ?? "Failed to load blog"}
      />
    );
  }

  const blog = blogsResponse.data;

  if (blog.organizationId !== slug) {
    return (
      <AdminStateCard
        tone="danger"
        title="Blog not available"
        description="This blog does not belong to this organization."
      />
    );
  }

  return (
    <AdminBlogDetail
      blog={blog}
      backHref={`/admin/organization/${slug}/manage/blogs`}
      editHref={`/admin/blogs/${blog_id}/edit?from=org&orgSlug=${slug}`}
    />
  );
};

export default BlogDetailPage;
