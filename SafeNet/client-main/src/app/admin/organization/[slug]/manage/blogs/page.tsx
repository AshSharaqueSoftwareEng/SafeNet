"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminBlogsService } from "@/services/admin-service/blogs.service";
import { ArrowRight, BookOpenText, CalendarDays, Eye, FileText, Globe, Loader2, Lock, Tag, UserPen } from "lucide-react";
import AdminKpiGrid from "@/components/admin/AdminKpiGrid";
import AdminStateCard from "@/components/admin/AdminStateCard";

const toLabelValue = (value?: string | null) => {
  if (!value || value.trim().length === 0) {
    return "Not provided";
  }
  return value;
};

const toDateLabel = (value: Date | string) => {
  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }
  return new Intl.DateTimeFormat("en-LK", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(parsedDate);
};

const toPreviewText = (value?: string | null) => {
  if (!value || value.trim().length === 0) {
    return "No preview available.";
  }
  return value;
};

type BlogsResponse = Awaited<ReturnType<typeof AdminBlogsService.getAllBlogs>>;

const AdminBlogsPage = () => {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [blogsResponse, setBlogsResponse] = useState<BlogsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    AdminBlogsService.getAllBlogs(slug)
      .then((res) => {
        if (active) setBlogsResponse(res);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading blogs…
      </div>
    );
  }

  if (!blogsResponse || blogsResponse.error) {
    return (
      <AdminStateCard
        tone="danger"
        title="Failed to load blogs"
        description={toLabelValue(blogsResponse?.message)}
      />
    );
  }

  const blogs = blogsResponse.data;
  const publicCount = blogs.filter((blog) => blog.isPublic).length;
  const privateCount = blogs.length - publicCount;
  const totalReads = blogs.reduce((sum, blog) => sum + blog.readCount, 0);

  return (
    <section className="space-y-3">
      <header className="flex items-center justify-between">
        <h2 className="text-base font-semibold tracking-tight text-foreground">Blogs</h2>

        <AdminKpiGrid
          items={[
            { label: "Blogs", value: blogs.length, icon: <BookOpenText className="h-3.5 w-3.5 text-muted-foreground" /> },
            { label: "Public", value: publicCount, icon: <Globe className="h-3.5 w-3.5 text-emerald-400" /> },
            { label: "Private", value: privateCount, icon: <Lock className="h-3.5 w-3.5 text-amber-400" /> },
            { label: "Reads", value: totalReads, icon: <Eye className="h-3.5 w-3.5 text-muted-foreground" /> },
          ]}
        />
      </header>



      <Card className="border-0 p-0 shadow-none">
        <CardContent className="p-0">
          {blogs.length === 0 ? (
            <AdminStateCard
              title="No blogs found"
              description="Create your first blog to start publishing updates."
              icon={<FileText className="h-4 w-4 text-muted-foreground" />}
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {blogs.map((blog) => (
                <Card
                  key={blog.id}
                  className="group relative h-full overflow-hidden border-border/70 bg-linear-to-b from-card via-card to-card/70 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg"
                >
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-primary/70 via-violet-400/70 to-cyan-400/70 opacity-70" />
                  <CardHeader className="space-y-1.5 pb-2 pt-3 px-3">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="line-clamp-2 text-sm leading-5">
                        {toLabelValue(blog.title)}
                      </CardTitle>
                      <Badge
                        variant="secondary"
                        className={blog.isPublic ? "shrink-0 border border-emerald-500/20 bg-emerald-500/10 text-emerald-200 text-[10px] px-1.5 py-0" : "shrink-0 border border-amber-500/20 bg-amber-500/10 text-amber-200 text-[10px] px-1.5 py-0"}
                      >
                        {blog.isPublic ? (
                          <Globe className="mr-0.5 h-3 w-3" />
                        ) : (
                          <Lock className="mr-0.5 h-3 w-3" />
                        )}
                        {blog.isPublic ? "Public" : "Private"}
                      </Badge>
                    </div>
                    <CardDescription className="line-clamp-2 text-xs leading-4 text-muted-foreground/90">
                      {toPreviewText(blog.excerpt)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 pb-3 px-3 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline" className="border-border/70 bg-background/60 text-[10px] px-1.5 py-0">
                        <Tag className="mr-0.5 h-2.5 w-2.5" />
                        {toLabelValue(blog.category)}
                      </Badge>
                      <Badge variant="outline" className="border-border/70 bg-background/60 text-[10px] px-1.5 py-0">
                        <Eye className="mr-0.5 h-2.5 w-2.5" />
                        {blog.readCount} reads
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span className="inline-flex items-center gap-1 truncate max-w-[55%]">
                        <UserPen className="h-3 w-3 shrink-0" />
                        <span className="truncate">{toLabelValue(blog.author)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <CalendarDays className="h-3 w-3" />
                        {toDateLabel(blog.createdAt)}
                      </span>
                    </div>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="w-full h-7 justify-between border-border/70 bg-background/60 hover:bg-background text-xs"
                    >
                      <Link href={`/admin/blogs/${blog.id}?from=org&orgSlug=${slug}`}>
                        View in admin
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>

  );
};

export default AdminBlogsPage;