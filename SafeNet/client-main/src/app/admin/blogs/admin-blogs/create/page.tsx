"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import AdminPageShell from "@/components/admin/AdminPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isAxiosError } from "axios";
import {
  ArrowLeft,
  CheckCircle2,
  FileEdit,
  Loader2,
  RotateCcw,
  Send,
} from "lucide-react";
import api from "@/lib/api";

const createBlogSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(300, "Title must be at most 300 characters"),
  author: z
    .string()
    .min(2, "Author must be at least 2 characters")
    .max(255, "Author must be at most 255 characters"),
  category: z
    .string()
    .min(2, "Category must be at least 2 characters")
    .max(100, "Category must be at most 100 characters"),
  excerpt: z
    .string()
    .min(10, "Excerpt must be at least 10 characters")
    .max(500, "Excerpt must be at most 500 characters"),
  content: z.string().min(20, "Content must be at least 20 characters"),
  image: z.string().optional(),
});

type CreateBlogFormValues = z.infer<typeof createBlogSchema>;

const AdminCreateBlogPage = () => {
  const [successTitle, setSuccessTitle] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<CreateBlogFormValues>({
    resolver: zodResolver(createBlogSchema),
    defaultValues: {
      title: "",
      author: "",
      category: "",
      excerpt: "",
      content: "",
      image: "",
    },
  });

  const onSubmit = async (values: CreateBlogFormValues) => {
    setSubmitError(null);
    setSuccessTitle(null);
    try {
      await api.post("/admin/blogs", {
        ...values,
        image: values.image?.trim() || "📝",
        isPublic: true,
        organizationId: null,
      });
      setSuccessTitle(values.title);
      reset();
    } catch (err) {
      if (isAxiosError(err)) {
        const message =
          (err.response?.data as { message?: string } | undefined)?.message ||
          err.message;
        setSubmitError(message);
      } else {
        setSubmitError("Failed to create blog. Please try again.");
      }
    }
  };

  return (
    <AdminPageShell
      title="Write New Blog"
      description="Create a platform-level public blog post visible to all users."
      icon={<FileEdit className="h-4 w-4" />}
      actions={
        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
          <Badge
            variant="outline"
            className="border-emerald-400/30 bg-emerald-500/10 text-emerald-100"
          >
            Always Public
          </Badge>
          <Button
            asChild
            variant="secondary"
            className="border-slate-700/80 bg-slate-900/70 text-slate-200 hover:bg-slate-800"
          >
            <Link href="/admin/blogs/admin-blogs">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Admin Blogs
            </Link>
          </Button>
        </div>
      }
    >
      {successTitle ? (
        <Card className="border-emerald-500/30 bg-emerald-500/10">
          <CardContent className="flex items-start gap-3 p-4">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium text-emerald-200">Blog published</p>
              <p className="text-xs text-emerald-300/80">
                &ldquo;{successTitle}&rdquo; was published successfully.
              </p>
            </div>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="shrink-0 border-emerald-500/30 bg-emerald-500/10 text-emerald-100 hover:bg-emerald-500/20"
            >
              <Link href="/admin/blogs/admin-blogs">View all blogs</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {submitError ? (
        <Card className="border-red-500/30 bg-red-500/10">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-red-300">{submitError}</p>
          </CardContent>
        </Card>
      ) : null}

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
                placeholder="Enter blog title"
                disabled={isSubmitting}
                className="border-slate-700/80 bg-slate-800/60 text-slate-100 placeholder:text-slate-500 focus-visible:ring-violet-500/50"
              />
              {errors.title ? (
                <p className="text-xs text-red-400">{errors.title.message}</p>
              ) : null}
            </div>

            {/* Author + Category */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="author" className="text-sm font-medium text-slate-200">
                  Author <span className="text-red-400">*</span>
                </Label>
                <Input
                  id="author"
                  {...register("author")}
                  placeholder="Author name"
                  disabled={isSubmitting}
                  className="border-slate-700/80 bg-slate-800/60 text-slate-100 placeholder:text-slate-500 focus-visible:ring-violet-500/50"
                />
                {errors.author ? (
                  <p className="text-xs text-red-400">{errors.author.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="category" className="text-sm font-medium text-slate-200">
                  Category <span className="text-red-400">*</span>
                </Label>
                <Input
                  id="category"
                  {...register("category")}
                  placeholder="e.g. Health, Fitness, Nutrition"
                  disabled={isSubmitting}
                  className="border-slate-700/80 bg-slate-800/60 text-slate-100 placeholder:text-slate-500 focus-visible:ring-violet-500/50"
                />
                {errors.category ? (
                  <p className="text-xs text-red-400">{errors.category.message}</p>
                ) : null}
              </div>
            </div>

            {/* Excerpt */}
            <div className="space-y-1.5">
              <Label htmlFor="excerpt" className="text-sm font-medium text-slate-200">
                Excerpt <span className="text-red-400">*</span>
                <span className="ml-2 text-xs font-normal text-slate-400">
                  Short summary shown in blog cards
                </span>
              </Label>
              <textarea
                id="excerpt"
                {...register("excerpt")}
                placeholder="Write a short, engaging summary of the blog post..."
                disabled={isSubmitting}
                rows={3}
                className="w-full resize-none rounded-md border border-slate-700/80 bg-slate-800/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.excerpt ? (
                <p className="text-xs text-red-400">{errors.excerpt.message}</p>
              ) : null}
            </div>

            {/* Content */}
            <div className="space-y-1.5">
              <Label htmlFor="content" className="text-sm font-medium text-slate-200">
                Content <span className="text-red-400">*</span>
                <span className="ml-2 text-xs font-normal text-slate-400">
                  Full blog body
                </span>
              </Label>
              <textarea
                id="content"
                {...register("content")}
                placeholder="Write the full blog post content here..."
                disabled={isSubmitting}
                rows={12}
                className="w-full resize-y rounded-md border border-slate-700/80 bg-slate-800/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.content ? (
                <p className="text-xs text-red-400">{errors.content.message}</p>
              ) : null}
            </div>

            {/* Image */}
            <div className="space-y-1.5">
              <Label htmlFor="image" className="text-sm font-medium text-slate-200">
                Image
                <span className="ml-2 text-xs font-normal text-slate-400">
                  Emoji or URL (optional, defaults to 📝)
                </span>
              </Label>
              <Input
                id="image"
                {...register("image")}
                placeholder="📝 or https://..."
                disabled={isSubmitting}
                className="border-slate-700/80 bg-slate-800/60 text-slate-100 placeholder:text-slate-500 focus-visible:ring-violet-500/50"
              />
              {errors.image ? (
                <p className="text-xs text-red-400">{errors.image.message}</p>
              ) : null}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-700/60 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  reset();
                  setSubmitError(null);
                  setSuccessTitle(null);
                }}
                disabled={isSubmitting || !isDirty}
                className="text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                {isSubmitting ? "Publishing..." : "Publish Blog"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AdminPageShell>
  );
};

export default AdminCreateBlogPage;
