"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isAxiosError } from "axios";
import {
  ArrowLeft,
  Globe,
  Lock,
  Loader2,
  Save,
} from "lucide-react";
import api from "@/lib/api";
import type { BlogResponse } from "@/services/admin-service/blogs.service";

const editBlogSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(300),
  author: z.string().min(2, "Author must be at least 2 characters").max(255),
  category: z.string().min(2, "Category must be at least 2 characters").max(100),
  excerpt: z.string().min(10, "Excerpt must be at least 10 characters").max(500),
  content: z.string().min(20, "Content must be at least 20 characters"),
  image: z.string().optional(),
  isPublic: z.boolean(),
});

type EditBlogFormValues = z.infer<typeof editBlogSchema>;

type Props = {
  blog: BlogResponse;
  backHref: string;
};

const AdminBlogEditForm = ({ blog, backHref }: Props) => {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<EditBlogFormValues>({
    resolver: zodResolver(editBlogSchema),
    defaultValues: {
      title: blog.title ?? "",
      author: blog.author ?? "",
      category: blog.category ?? "",
      excerpt: blog.excerpt ?? "",
      content: blog.content ?? "",
      image: blog.image ?? "",
      isPublic: blog.isPublic,
    },
  });

  const isPublic = watch("isPublic");

  const onSubmit = async (values: EditBlogFormValues) => {
    setSubmitError(null);
    try {
      await api.patch(`/admin/blogs/${blog.id}`, {
        ...values,
        image: values.image?.trim() || "📝",
      });
      router.push(backHref);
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
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button
          asChild
          variant="secondary"
          size="sm"
          className="border-slate-700/80 bg-slate-900/70 text-slate-200 hover:bg-slate-800"
        >
          <Link href={backHref}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to post
          </Link>
        </Button>
      </div>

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
                <span className="ml-2 text-xs font-normal text-slate-400">Full blog body</span>
              </Label>
              <textarea
                id="content"
                {...register("content")}
                disabled={isSubmitting}
                rows={14}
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
                disabled={isSubmitting}
                className="border-slate-700/80 bg-slate-800/60 text-slate-100 placeholder:text-slate-500 focus-visible:ring-violet-500/50"
              />
              {errors.image ? (
                <p className="text-xs text-red-400">{errors.image.message}</p>
              ) : null}
            </div>

            {/* Visibility toggle */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-200">Visibility</Label>
              <button
                type="button"
                onClick={() => setValue("isPublic", !isPublic, { shouldDirty: true })}
                disabled={isSubmitting}
                className="flex items-center gap-2 rounded-md border border-slate-700/80 bg-slate-800/60 px-3 py-2 text-sm text-slate-100 transition-colors hover:bg-slate-700/60 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPublic ? (
                  <>
                    <Globe className="h-4 w-4 text-emerald-400" />
                    <Badge className="border border-emerald-500/20 bg-emerald-500/10 text-emerald-200">
                      Public
                    </Badge>
                    <span className="text-slate-400">— visible to everyone</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 text-amber-400" />
                    <Badge className="border border-amber-500/20 bg-amber-500/10 text-amber-200">
                      Private
                    </Badge>
                    <span className="text-slate-400">— admin only</span>
                  </>
                )}
              </button>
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
                {isSubmitting ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminBlogEditForm;
