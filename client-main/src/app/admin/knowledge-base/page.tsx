"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AdminPageShell from "@/components/admin/AdminPageShell";
import AdminStateCard from "@/components/admin/AdminStateCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";
import { isAxiosError } from "axios";
import {
  BookMarked,
  Eye,
  Loader2,
  PenLine,
  Plus,
  RefreshCcw,
  Search,
  Trash2,
} from "lucide-react";
import type { KnowledgeBase } from "@/types";

const KnowledgeBasePage = () => {
  const [items, setItems] = useState<KnowledgeBase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async (q?: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (q?.trim()) params.set("search", q.trim());
      const url = `/admin/knowledge-base${params.toString() ? `?${params.toString()}` : ""}`;
      const res = await api.get<{ data: KnowledgeBase[] }>(url);
      setItems(res.data.data);
    } catch (err) {
      if (isAxiosError(err)) {
        setError(
          (err.response?.data as { message?: string } | undefined)?.message ??
            err.message,
        );
      } else {
        setError("Failed to load knowledge base");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void load(search);
  };

  const handleDelete = async (id: string) => {
    if (confirmId !== id) {
      setConfirmId(id);
      return;
    }
    setDeletingId(id);
    try {
      await api.delete(`/admin/knowledge-base/${id}`);
      setItems((prev) => prev.filter((item) => item.id !== id));
      setConfirmId(null);
    } catch (err) {
      if (isAxiosError(err)) {
        setError(
          (err.response?.data as { message?: string } | undefined)?.message ??
            err.message,
        );
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AdminPageShell
      title="Knowledge Base"
      description="Manage cybersecurity knowledge articles indexed for the AI assistant."
      icon={<BookMarked className="h-4 w-4" />}
      actions={
        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
          <Button
            variant="secondary"
            className="border-slate-700/80 bg-slate-900/70 text-slate-200 hover:bg-slate-800"
            onClick={() => void load(search)}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCcw className="mr-2 h-4 w-4" />
            )}
            Refresh
          </Button>
          <Button asChild className="bg-violet-600 text-white hover:bg-violet-700">
            <Link href="/admin/knowledge-base/create">
              <Plus className="mr-2 h-4 w-4" />
              New Entry
            </Link>
          </Button>
        </div>
      }
    >
      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or content…"
          className="border-slate-700/80 bg-slate-900/60 text-slate-100 placeholder:text-slate-500 focus-visible:ring-violet-500/50"
        />
        <Button
          type="submit"
          variant="secondary"
          className="shrink-0 border-slate-700/80 bg-slate-900/70 text-slate-200 hover:bg-slate-800"
        >
          <Search className="h-4 w-4" />
        </Button>
      </form>

      {/* Stats bar */}
      <Card className="border-slate-700/70 bg-slate-900/50">
        <CardContent className="flex flex-wrap items-center gap-2 p-3">
          <Badge variant="secondary" className="bg-slate-800/80 text-slate-200">
            Total: {items.length}
          </Badge>
          <Badge variant="secondary" className="bg-violet-500/15 text-violet-200">
            Categories:{" "}
            {new Set(items.map((i) => i.category)).size}
          </Badge>
        </CardContent>
      </Card>

      {error ? (
        <AdminStateCard
          tone="danger"
          title="Failed to load knowledge base"
          description={`${error}. Please check your network and retry.`}
          action={
            <Button
              variant="outline"
              className="border-red-400/40 bg-red-500/10 text-red-100 hover:bg-red-500/20"
              onClick={() => void load(search)}
            >
              <RefreshCcw className="mr-2 h-4 w-4" />
              Try again
            </Button>
          }
        />
      ) : null}

      {!error && !isLoading && items.length === 0 ? (
        <AdminStateCard
          tone="warning"
          title="No knowledge base entries yet"
          description="Add the first article to start building the AI knowledge base."
          action={
            <Button asChild className="bg-violet-600 text-white hover:bg-violet-700">
              <Link href="/admin/knowledge-base/create">
                <Plus className="mr-2 h-4 w-4" />
                New Entry
              </Link>
            </Button>
          }
        />
      ) : null}

      {/* Skeleton loader */}
      {!error && isLoading ? (
        <Card className="border-slate-700/70 bg-slate-900/50">
          <CardContent className="p-0">
            <div className="divide-y divide-slate-800/60">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-4 py-3">
                  <div className="h-4 w-2/5 animate-pulse rounded bg-slate-700/70" />
                  <div className="h-4 w-1/5 animate-pulse rounded bg-slate-700/50" />
                  <div className="ml-auto h-4 w-16 animate-pulse rounded bg-slate-700/40" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Table */}
      {!error && items.length > 0 ? (
        <Card className="border-slate-700/70 bg-slate-900/50">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-800/60 text-left text-xs text-slate-400">
                    <th className="px-4 py-3 font-medium">Title</th>
                    <th className="hidden px-4 py-3 font-medium sm:table-cell">Category</th>
                    <th className="hidden px-4 py-3 font-medium md:table-cell">Tags</th>
                    <th className="hidden px-4 py-3 font-medium lg:table-cell">Views</th>
                    <th className="hidden px-4 py-3 font-medium lg:table-cell">Created</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-slate-800/30"
                      onClick={() => {
                        if (confirmId === item.id) setConfirmId(null);
                      }}
                    >
                      <td className="max-w-xs px-4 py-3">
                        <p className="truncate font-medium text-slate-100">{item.title}</p>
                      </td>
                      <td className="hidden px-4 py-3 sm:table-cell">
                        <Badge
                          variant="secondary"
                          className="bg-violet-500/15 text-violet-200"
                        >
                          {item.category}
                        </Badge>
                      </td>
                      <td className="hidden px-4 py-3 md:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {item.tags.slice(0, 3).map((tag) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              className="bg-slate-800/80 text-xs text-slate-300"
                            >
                              {tag}
                            </Badge>
                          ))}
                          {item.tags.length > 3 ? (
                            <Badge
                              variant="secondary"
                              className="bg-slate-800/80 text-xs text-slate-400"
                            >
                              +{item.tags.length - 3}
                            </Badge>
                          ) : null}
                        </div>
                      </td>
                      <td className="hidden px-4 py-3 text-slate-400 lg:table-cell">
                        {item.viewCount}
                      </td>
                      <td className="hidden px-4 py-3 text-slate-400 lg:table-cell">
                        {new Date(item.createdAt).toLocaleDateString("en-LK", {
                          dateStyle: "medium",
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            asChild
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
                          >
                            <Link href={`/admin/knowledge-base/${item.id}`}>
                              <Eye className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                          <Button
                            asChild
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
                          >
                            <Link href={`/admin/knowledge-base/${item.id}/edit`}>
                              <PenLine className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={deletingId === item.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleDelete(item.id);
                            }}
                            className={`h-7 px-2 ${
                              confirmId === item.id
                                ? "bg-red-500/20 text-red-300 hover:bg-red-500/30"
                                : "text-slate-400 hover:bg-slate-800/60 hover:text-red-300"
                            }`}
                          >
                            {deletingId === item.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : confirmId === item.id ? (
                              <span className="text-xs">Confirm?</span>
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </AdminPageShell>
  );
};

export default KnowledgeBasePage;
