"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AdminStateCard from "@/components/admin/AdminStateCard";
import AdminPageShell from "@/components/admin/AdminPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { isAxiosError } from "axios";
import { BookOpenText, Loader2, PenLine, RefreshCcw } from "lucide-react";
import BlogCardsClient from "../components/BlogCardsClient";
import api from "@/lib/api";
import type { AdminBlogResponse } from "../types";

const AdminBlogsPage = () => {
  const [blogs, setBlogs] = useState<AdminBlogResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null);

  const loadBlogs = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await api.get<{ data: AdminBlogResponse[] }>("/admin/admin-blogs");
      const sorted = response.data.data.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      setBlogs(sorted);
      setLastUpdatedAt(new Date());
    } catch (err) {
      if (isAxiosError(err)) {
        const message =
          (err.response?.data as { message?: string } | undefined)?.message ||
          err.message;
        setError(message);
      } else {
        setError("Failed to load admin blogs");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBlogs();
  }, [loadBlogs]);

  const stats = useMemo(() => {
    const total = blogs.length;
    const publicCount = blogs.filter((b) => b.isPublic).length;
    const totalReads = blogs.reduce((sum, b) => sum + (b.readCount || 0), 0);
    return { total, publicCount, totalReads };
  }, [blogs]);

  const currentDateTimeLabel = lastUpdatedAt
    ? new Intl.DateTimeFormat("en-LK", { dateStyle: "medium", timeStyle: "short" }).format(
        lastUpdatedAt,
      )
    : "Not yet synced";

  return (
    <AdminPageShell
      title="Admin Blogs"
      description="Platform-level public blog posts authored by the system admin."
      icon={<BookOpenText className="h-4 w-4" />}
      actions={
        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
          <Button
            type="button"
            variant="secondary"
            className="border-slate-700/80 bg-slate-900/70 text-slate-200 hover:bg-slate-800"
            onClick={() => void loadBlogs()}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCcw className="mr-2 h-4 w-4" />
            )}
            Refresh
          </Button>
          <Button
            asChild
            className="bg-violet-600 text-white hover:bg-violet-700"
          >
            <Link href="/admin/blogs/admin-blogs/create">
              <PenLine className="mr-2 h-4 w-4" />
              Write New Blog
            </Link>
          </Button>
        </div>
      }
    >
      <Card className="border-slate-700/70 bg-slate-900/50">
        <CardContent className="flex flex-wrap items-center gap-2 p-3">
          <Badge variant="secondary" className="bg-slate-800/80 text-slate-200">
            Total: {stats.total}
          </Badge>
          <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-200">
            Public: {stats.publicCount}
          </Badge>
          <Badge variant="secondary" className="bg-cyan-500/15 text-cyan-200">
            Total Reads: {stats.totalReads}
          </Badge>
          <span className="ml-auto text-xs text-slate-400">Synced: {currentDateTimeLabel}</span>
        </CardContent>
      </Card>

      {error ? (
        <AdminStateCard
          tone="danger"
          title="Failed to load admin blogs"
          description={`${error}. Please check your network and retry.`}
          action={
            <Button
              type="button"
              variant="outline"
              className="border-red-400/40 bg-red-500/10 text-red-100 hover:bg-red-500/20"
              onClick={() => void loadBlogs()}
            >
              <RefreshCcw className="mr-2 h-4 w-4" />
              Try again
            </Button>
          }
        />
      ) : null}

      {!error && !isLoading && blogs.length === 0 ? (
        <AdminStateCard
          tone="warning"
          title="No admin blogs yet"
          description="Write the first platform-level blog post to get started."
          action={
            <Button
              asChild
              className="bg-violet-600 text-white hover:bg-violet-700"
            >
              <Link href="/admin/blogs/admin-blogs/create">
                <PenLine className="mr-2 h-4 w-4" />
                Write New Blog
              </Link>
            </Button>
          }
        />
      ) : null}

      {!error && isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card
              key={`skeleton-${index}`}
              className="border-slate-700/70 bg-slate-900/60"
              aria-hidden
            >
              <CardContent className="space-y-2.5 p-3">
                <div className="h-3 w-1/2 animate-pulse rounded bg-slate-700/70" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-slate-700/60" />
                <div className="h-3 w-full animate-pulse rounded bg-slate-700/50" />
                <div className="h-3 w-4/5 animate-pulse rounded bg-slate-700/50" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}

      {!error && blogs.length > 0 ? (
        <BlogCardsClient blogs={blogs} from="admin-blogs" />
      ) : null}
    </AdminPageShell>
  );
};

export default AdminBlogsPage;
