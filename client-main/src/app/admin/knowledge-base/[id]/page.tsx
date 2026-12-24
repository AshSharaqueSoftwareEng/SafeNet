"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AdminPageShell from "@/components/admin/AdminPageShell";
import AdminStateCard from "@/components/admin/AdminStateCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import api from "@/lib/api";
import { isAxiosError } from "axios";
import {
  ArrowLeft,
  BookMarked,
  Eye,
  Loader2,
  PenLine,
  RefreshCcw,
} from "lucide-react";
import type { KnowledgeBase } from "@/types";

const KnowledgeBaseDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<KnowledgeBase | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await api.get<{ data: KnowledgeBase }>(`/admin/knowledge-base/${id}`);
      setItem(res.data.data);
    } catch (err) {
      if (isAxiosError(err)) {
        setError(
          (err.response?.data as { message?: string } | undefined)?.message ??
            err.message,
        );
      } else {
        setError("Failed to load entry");
      }
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminPageShell
      title={item?.title ?? "Knowledge Base Entry"}
      description="Review the full article content and metadata."
      icon={<BookMarked className="h-4 w-4" />}
      actions={
        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
          <Button
            asChild
            variant="secondary"
            className="border-slate-700/80 bg-slate-900/70 text-slate-200 hover:bg-slate-800"
          >
            <Link href="/admin/knowledge-base">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
          {item ? (
            <Button asChild className="bg-violet-600 text-white hover:bg-violet-700">
              <Link href={`/admin/knowledge-base/${id}/edit`}>
                <PenLine className="mr-2 h-4 w-4" />
                Edit
              </Link>
            </Button>
          ) : null}
        </div>
      }
    >
      {isLoading ? (
        <Card className="border-slate-700/70 bg-slate-900/50">
          <CardContent className="space-y-3 p-5">
            <div className="h-5 w-3/4 animate-pulse rounded bg-slate-700/70" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-700/50" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-700/40" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-slate-700/40" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-700/40" />
          </CardContent>
        </Card>
      ) : null}

      {error ? (
        <AdminStateCard
          tone="danger"
          title="Failed to load entry"
          description={`${error}. Please try again.`}
          action={
            <Button
              variant="outline"
              className="border-red-400/40 bg-red-500/10 text-red-100 hover:bg-red-500/20"
              onClick={() => void load()}
            >
              <RefreshCcw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          }
        />
      ) : null}

      {!isLoading && !error && item ? (
        <>
          {/* Metadata */}
          <Card className="border-slate-700/70 bg-slate-900/50">
            <CardContent className="flex flex-wrap items-center gap-3 p-4">
              <Badge variant="secondary" className="bg-violet-500/15 text-violet-200">
                {item.category}
              </Badge>
              {item.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="bg-slate-800/80 text-xs text-slate-300"
                >
                  {tag}
                </Badge>
              ))}
              <span className="ml-auto flex items-center gap-1.5 text-xs text-slate-400">
                <Eye className="h-3.5 w-3.5" />
                {item.viewCount} views
              </span>
              {isLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />
              ) : null}
            </CardContent>
          </Card>

          {/* Content */}
          <Card className="border-slate-700/70 bg-slate-900/50">
            <CardHeader className="border-b border-slate-800/60 pb-3">
              <CardTitle className="text-base font-semibold text-slate-100">
                {item.title}
              </CardTitle>
              <p className="text-xs text-slate-400">
                Created{" "}
                {new Date(item.createdAt).toLocaleDateString("en-LK", {
                  dateStyle: "long",
                })}{" "}
                · Updated{" "}
                {new Date(item.updatedAt).toLocaleDateString("en-LK", {
                  dateStyle: "long",
                })}
              </p>
            </CardHeader>
            <CardContent className="p-5">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-300">
                {item.content}
              </pre>
            </CardContent>
          </Card>
        </>
      ) : null}
    </AdminPageShell>
  );
};

export default KnowledgeBaseDetailPage;
