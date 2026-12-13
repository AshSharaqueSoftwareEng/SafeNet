"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import AdminPageShell from "@/components/admin/AdminPageShell";
import AdminStateCard from "@/components/admin/AdminStateCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "@/lib/api";
import { isAxiosError } from "axios";
import {
  ArrowLeft,
  BookMarked,
  Loader2,
  RefreshCcw,
  Save,
} from "lucide-react";
import type { KnowledgeBase } from "@/types";

const schema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(500, "Title must be at most 500 characters"),
  category: z
    .string()
    .min(2, "Category must be at least 2 characters")
    .max(100, "Category must be at most 100 characters"),
  tags: z.string().optional(),
  content: z.string().min(20, "Content must be at least 20 characters"),
});

type FormValues = z.infer<typeof schema>;

const EditKnowledgeBasePage = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [isFetching, setIsFetching] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const load = useCallback(async () => {
    try {
      setIsFetching(true);
      setFetchError(null);
      const res = await api.get<{ data: KnowledgeBase }>(`/admin/knowledge-base/${id}`);
      const item = res.data.data;
      reset({
        title: item.title,
        category: item.category,
        tags: item.tags.join(", "),
        content: item.content,
      });
    } catch (err) {
      if (isAxiosError(err)) {
        setFetchError(
          (err.response?.data as { message?: string } | undefined)?.message ??
            err.message,
        );
      } else {
        setFetchError("Failed to load entry");
      }
    } finally {
      setIsFetching(false);
    }
  }, [id, reset]);

  useEffect(() => {
    void load();
  }, [load]);

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    try {
      const tags = values.tags
        ? values.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [];
      await api.patch(`/admin/knowledge-base/${id}`, {
        title: values.title,
        content: values.content,
        category: values.category,
        tags,
      });
      router.push(`/admin/knowledge-base/${id}`);
      router.refresh();
    } catch (err) {
      if (isAxiosError(err)) {
        const body = err.response?.data as { message?: string } | undefined;
        setSubmitError(body?.message ?? err.message);
      } else {
        setSubmitError("Failed to save changes. Please try again.");
      }
    }
  };

  return (
    <AdminPageShell
      title="Edit Knowledge Base Entry"
      description="Update the article. The embedding will be regenerated automatically if title or content changes."
      icon={<BookMarked className="h-4 w-4" />}
      actions={
        <Button
          asChild
          variant="secondary"
          className="border-slate-700/80 bg-slate-900/70 text-slate-200 hover:bg-slate-800"
        >
          <Link href={`/admin/knowledge-base/${id}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Entry
          </Link>
        </Button>
      }
    >
      {isFetching ? (
        <Card className="border-slate-700/70 bg-slate-900/50">
          <CardContent className="space-y-3 p-5">
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-700/70" />
            <div className="h-9 w-full animate-pulse rounded bg-slate-700/50" />
            <div className="h-4 w-1/4 animate-pulse rounded bg-slate-700/70" />
            <div className="h-48 w-full animate-pulse rounded bg-slate-700/40" />
          </CardContent>
        </Card>
      ) : null}

      {fetchError ? (
        <AdminStateCard
          tone="danger"
          title="Failed to load entry"
          description={`${fetchError}. Please try again.`}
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

      {submitError ? (
        <Card className="border-red-500/30 bg-red-500/10">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-red-300">{submitError}</p>
          </CardContent>
        </Card>
      ) : null}

      {!isFetching && !fetchError ? (
        <Card className="border-slate-700/70 bg-slate-900/50">
          <CardContent className="p-5">
            <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-5">

              {/* Title */}
              <div className="space-y-1.5">
                <Label htmlFor="title" className="text-sm font-medium text-slate-200">
                  Title <span className="text-red-400">*</span>
                </Label>
                <Input
                  id="title"
                  {...register("title")}
                  disabled={isSubmitting}
                  className="border-slate-700/80 bg-slate-800/60 text-slate-100 placeholder:text-slate-500 focus-visible:ring-violet-500/50"
                />
                {errors.title ? (
                  <p className="text-xs text-red-400">{errors.title.message}</p>
                ) : null}
              </div>

              {/* Category + Tags */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="category" className="text-sm font-medium text-slate-200">
                    Category <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="category"
                    {...register("category")}
                    disabled={isSubmitting}
                    className="border-slate-700/80 bg-slate-800/60 text-slate-100 placeholder:text-slate-500 focus-visible:ring-violet-500/50"
                  />
                  {errors.category ? (
                    <p className="text-xs text-red-400">{errors.category.message}</p>
                  ) : null}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tags" className="text-sm font-medium text-slate-200">
                    Tags
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      comma-separated
                    </span>
                  </Label>
                  <Input
                    id="tags"
                    {...register("tags")}
                    disabled={isSubmitting}
                    className="border-slate-700/80 bg-slate-800/60 text-slate-100 placeholder:text-slate-500 focus-visible:ring-violet-500/50"
                  />
                </div>
              </div>

              {/* Content */}
              <div className="space-y-1.5">
                <Label htmlFor="content" className="text-sm font-medium text-slate-200">
                  Content <span className="text-red-400">*</span>
                  <span className="ml-2 text-xs font-normal text-slate-400">
                    Changing this will regenerate the AI embedding
                  </span>
                </Label>
                <textarea
                  id="content"
                  {...register("content")}
                  disabled={isSubmitting}
                  rows={16}
                  className="w-full resize-y rounded-md border border-slate-700/80 bg-slate-800/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 disabled:cursor-not-allowed disabled:opacity-50"
                />
                {errors.content ? (
                  <p className="text-xs text-red-400">{errors.content.message}</p>
                ) : null}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 border-t border-slate-700/60 pt-4">
                <Button
                  type="submit"
                  disabled={isSubmitting || !isDirty}
                  className="bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  {isSubmitting ? "Saving…" : "Save Changes"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}
    </AdminPageShell>
  );
};

export default EditKnowledgeBasePage;
