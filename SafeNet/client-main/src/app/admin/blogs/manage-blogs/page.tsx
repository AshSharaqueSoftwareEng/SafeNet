"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AdminStateCard from "@/components/admin/AdminStateCard";
import AdminPageShell from "@/components/admin/AdminPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { isAxiosError } from "axios";
import {
  BookOpenText,
  Loader2,
  RefreshCcw,
  Sparkles,
} from "lucide-react";
import BlogSearchFilter from "../components/BlogSearchFilter";
import BlogCardsClient from "../components/BlogCardsClient";
import api from "@/lib/api";
import type { BlogResponse, BlogVisibility } from "../types";

const DEFAULT_VISIBILITY: BlogVisibility = "all";

const AdminBlogsPage = () => {
  const [blogs, setBlogs] = useState<BlogResponse[]>([]);
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState<BlogVisibility>(DEFAULT_VISIBILITY);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null);

  const loadBlogs = useCallback(
    async (filters: { search?: string; visibility: BlogVisibility }) => {
      try {
        setIsLoading(true);
        setError(null);

        const params: Record<string, string> = {};
        if (filters.search?.trim()) {
          params.search = filters.search.trim();
        }
        if (filters.visibility !== "all") {
          params.visibility = filters.visibility;
        }

        const response = await api.get<{ data: BlogResponse[] }>("/admin/blogs", {
          params,
        });

        const sortedBlogs = response.data.data.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        setBlogs(sortedBlogs);
        setLastUpdatedAt(new Date());
      } catch (err) {
        if (isAxiosError(err)) {
          const message =
            (err.response?.data as { message?: string } | undefined)?.message ||
            err.message;
          setError(message);
        } else {
          setError("Failed to load blogs");
        }
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadBlogs({ search: undefined, visibility: DEFAULT_VISIBILITY });
  }, [loadBlogs]);

  const dashboardStats = useMemo(() => {
    const total = blogs.length;
    const publicCount = blogs.filter((blog) => blog.isPublic).length;
    const privateCount = total - publicCount;
    const organizationCount = blogs.filter((blog) => Boolean(blog.organizationId)).length;
    const totalReads = blogs.reduce((sum, blog) => sum + (blog.readCount || 0), 0);
    const avgReads = total > 0 ? Math.round(totalReads / total) : 0;

    return {
      total,
      publicCount,
      privateCount,
      organizationCount,
      avgReads,
    };
  }, [blogs]);

  const activeFilterCount = Number(Boolean(search.trim())) + Number(visibility !== "all");
  const currentDateTimeLabel = lastUpdatedAt
    ? new Intl.DateTimeFormat("en-LK", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(lastUpdatedAt)
    : "Not yet synced";

  return (
    <AdminPageShell
      title="Blogs"
      description="Moderate and explore blog content with smart filtering, visibility insights, and quick performance context."
      icon={<BookOpenText className="h-4 w-4" />}
      actions={
        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
          <Badge
            variant="outline"
            className="border-violet-400/30 bg-violet-500/10 text-violet-100"
          >
            <Sparkles className="mr-1 h-3.5 w-3.5" />
            {activeFilterCount > 0
              ? `${activeFilterCount} active filter${activeFilterCount > 1 ? "s" : ""}`
              : "No active filters"}
          </Badge>
          <Button
            type="button"
            variant="secondary"
            className="border-slate-700/80 bg-slate-900/70 text-slate-200 hover:bg-slate-800"
            onClick={() => void loadBlogs({ search, visibility })}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCcw className="mr-2 h-4 w-4" />
            )}
            Refresh
          </Button>
        </div>
      }
    >
      <BlogSearchFilter
        initialSearch={search}
        initialVisibility={visibility}
        isLoading={isLoading}
        onFilterChange={({ search: nextSearch, visibility: nextVisibility }) => {
          setSearch(nextSearch ?? "");
          setVisibility(nextVisibility);
          void loadBlogs({ search: nextSearch, visibility: nextVisibility });
        }}
      />

      <Card className="border-slate-700/70 bg-slate-900/50">
        <CardContent className="flex flex-wrap items-center gap-2 p-3">
          <Badge variant="secondary" className="bg-slate-800/80 text-slate-200">
            Total: {dashboardStats.total}
          </Badge>
          <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-200">
            Public: {dashboardStats.publicCount}
          </Badge>
          <Badge variant="secondary" className="bg-amber-500/15 text-amber-200">
            Private: {dashboardStats.privateCount}
          </Badge>
          <Badge variant="secondary" className="bg-cyan-500/15 text-cyan-200">
            Avg Reads: {dashboardStats.avgReads}
          </Badge>
          <span className="ml-auto text-xs text-slate-400">Synced: {currentDateTimeLabel}</span>
        </CardContent>
      </Card>

      {error ? (
        <AdminStateCard
          tone="danger"
          title="Failed to load blogs"
          description={`${error}. Please check your network and retry.`}
          action={
            <Button
              type="button"
              variant="outline"
              className="border-red-400/40 bg-red-500/10 text-red-100 hover:bg-red-500/20"
              onClick={() => void loadBlogs({ search, visibility })}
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
          title="No matching blogs found"
          description="Try broader search terms or switch visibility to all blogs."
          action={
            <Button
              type="button"
              variant="outline"
              className="border-amber-400/40 bg-amber-500/10 text-amber-100 hover:bg-amber-500/20"
              onClick={() => {
                setSearch("");
                setVisibility(DEFAULT_VISIBILITY);
                void loadBlogs({ search: undefined, visibility: DEFAULT_VISIBILITY });
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : null}

      {!error && isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card
              key={`blog-skeleton-${index}`}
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
        <BlogCardsClient blogs={blogs} from="manage-blogs" />
      ) : null}
    </AdminPageShell>
  );
};

export default AdminBlogsPage;
