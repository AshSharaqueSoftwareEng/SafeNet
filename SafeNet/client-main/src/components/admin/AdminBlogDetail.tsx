"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import AdminKpiGrid from "@/components/admin/AdminKpiGrid";
import { cn } from "@/lib/utils";
import type { BlogResponse } from "@/services/admin-service/blogs.service";
import api from "@/lib/api";
import { isAxiosError } from "axios";
import {
  ArrowLeft,
  BookOpenText,
  CalendarDays,
  Clock3,
  ExternalLink,
  Eye,
  Globe,
  Hash,
  Lock,
  Loader2,
  Pencil,
  Tag,
  Trash2,
  UserPen,
} from "lucide-react";

type AdminBlogDetailProps = {
  blog: BlogResponse;
  backHref: string;
  editHref: string;
};

const toLabelValue = (value?: string | null) => {
  if (!value || value.trim().length === 0) return "Not provided";
  return value;
};

const toDateLabel = (value: Date | string) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "Invalid date";
  return new Intl.DateTimeFormat("en-LK", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(d);
};

const toImageSource = (value?: string | null) => {
  if (!value || value.trim().length === 0) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed.toString();
  } catch {
    return null;
  }
  return null;
};

const toReadingStats = (value?: string | null) => {
  const words = (value?.trim() ?? "").split(/\s+/).filter(Boolean).length;
  return { words, minutes: Math.max(1, Math.ceil(words / 200)) };
};

const truncate = (value: string, max: number) => {
  const t = value.trim();
  return t.length <= max ? t : `${t.slice(0, max).trimEnd()}…`;
};

const AdminBlogDetail = ({ blog, backHref, editHref }: AdminBlogDetailProps) => {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const imageSource = toImageSource(blog.image);
  const readingStats = toReadingStats(blog.content);
  const contentText = blog.content?.trim().length ? blog.content : "No content.";
  const titleText = toLabelValue(blog.title);
  const excerptText = toLabelValue(blog.excerpt);

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${titleText}"? This cannot be undone.`)) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.delete(`/admin/blogs/${blog.id}`);
      router.push(backHref);
      router.refresh();
    } catch (err) {
      if (isAxiosError(err)) {
        const body = err.response?.data as { message?: string } | undefined;
        setDeleteError(body?.message ?? err.message);
      } else {
        setDeleteError("Failed to delete blog.");
      }
      setDeleting(false);
    }
  };

  return (
    <section className="space-y-4 pb-2" aria-labelledby="blog-admin-title">

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <Button
          variant="outline"
          size="sm"
          className="w-fit border-border/70 bg-background/60"
          asChild
        >
          <Link href={backHref}>
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden />
            Back
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {blog.isPublic ? (
            <Button variant="outline" size="sm" className="border-border/70 bg-background/60" asChild>
              <Link href={`/blog/${blog.id}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" aria-hidden />
                Public preview
              </Link>
            </Button>
          ) : null}
          <Button variant="outline" size="sm" className="border-border/70 bg-background/60" asChild>
            <Link href={editHref}>
              <Pencil className="mr-2 h-4 w-4" aria-hidden />
              Edit
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-red-500/30 bg-red-500/5 text-red-300 hover:bg-red-500/15 hover:text-red-200"
            onClick={() => void handleDelete()}
            disabled={deleting}
          >
            {deleting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <Trash2 className="mr-2 h-4 w-4" aria-hidden />
            )}
            {deleting ? "Deleting…" : "Delete"}
          </Button>
        </div>
      </div>

      {deleteError ? (
        <p className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {deleteError}
        </p>
      ) : null}

      <AdminKpiGrid
        items={[
          {
            label: "Author",
            value: truncate(toLabelValue(blog.author), 22),
            icon: <UserPen className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />,
          },
          {
            label: "Created",
            value: toDateLabel(blog.createdAt),
            icon: <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />,
          },
          {
            label: "Reads",
            value: blog.readCount,
            icon: <Eye className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />,
          },
          {
            label: "Words",
            value: readingStats.words,
            icon: <Hash className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />,
          },
          {
            label: "Est. read",
            value: readingStats.words > 0 ? `${readingStats.minutes} min` : "—",
            icon: <Clock3 className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />,
          },
        ]}
      />

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <BookOpenText className="h-3.5 w-3.5" aria-hidden />
          <span>Admin · Blog post</span>
        </div>
        <h1 id="blog-admin-title" className="text-balance text-xl font-semibold tracking-tight sm:text-2xl">
          {titleText}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">{excerptText}</p>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Post classification">
          <Badge
            variant="secondary"
            className={
              blog.isPublic
                ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-200"
                : "border border-amber-500/20 bg-amber-500/10 text-amber-200"
            }
          >
            {blog.isPublic
              ? <Globe className="mr-1 h-3.5 w-3.5" aria-hidden />
              : <Lock className="mr-1 h-3.5 w-3.5" aria-hidden />}
            {blog.isPublic ? "Public" : "Private"}
          </Badge>
          <Badge variant="outline" className="border-border/70 bg-background/60 text-xs">
            <Tag className="mr-1 h-3 w-3" aria-hidden />
            {toLabelValue(blog.category)}
          </Badge>
        </div>
      </header>

      <div
        role="status"
        className={cn(
          "rounded-lg border px-4 py-3 text-sm leading-relaxed",
          blog.isPublic
            ? "border-emerald-500/25 bg-emerald-500/5 text-emerald-100/90"
            : "border-amber-500/25 bg-amber-500/5 text-amber-100/90",
        )}
      >
        <span className="font-medium">{blog.isPublic ? "Visible to the public" : "Not listed publicly"}</span>
        <span className="text-muted-foreground">
          {" — "}
          {blog.isPublic
            ? "Anyone with access to your site can find this post."
            : "Only admins can review this post here; visitors will not see it as a public article."}
        </span>
      </div>

      <Separator className="bg-border/70" />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(200px,260px)] lg:items-start">
        <article className="min-w-0 space-y-4">
          <section aria-labelledby="cover-heading" className="space-y-1.5">
            <h2 id="cover-heading" className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Cover image</h2>
            <div className="overflow-hidden rounded-lg border border-border/70 bg-muted/20">
              {imageSource ? (
                <Image
                  src={imageSource}
                  alt={`Cover image for ${titleText}`}
                  width={1600}
                  height={900}
                  className="h-[180px] w-full object-cover sm:h-[240px]"
                  unoptimized
                />
              ) : (
                <div className="flex min-h-[120px] flex-col items-center justify-center gap-1.5 px-4 py-6 text-center">
                  <p className="text-xs text-muted-foreground">No valid image URL — preview unavailable.</p>
                  <p className="max-w-md wrap-break-word font-mono text-[10px] text-muted-foreground/80">
                    {toLabelValue(blog.image)}
                  </p>
                </div>
              )}
            </div>
          </section>

          <section aria-labelledby="body-heading" className="space-y-1.5">
            <h2 id="body-heading" className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Body content</h2>
            <Card className="border-border/70 bg-background/40">
              <CardHeader className="px-4 py-2">
                <CardTitle className="text-sm">Article</CardTitle>
                <CardDescription className="text-xs">Raw body text as stored.</CardDescription>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="max-w-[65ch] border-l-2 border-primary/25 pl-3">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{contentText}</p>
                </div>
              </CardContent>
            </Card>
          </section>
        </article>

        <aside className="min-w-0 space-y-3 lg:sticky lg:top-4 lg:self-start" aria-label="Record and identifiers">
          <Card className="border-border/70 bg-background/40">
            <CardContent className="p-3">
              <dl className="space-y-2 text-xs">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-muted-foreground">Post ID</dt>
                  <dd>
                    <code className="break-all rounded bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                      {blog.id}
                    </code>
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-muted-foreground">Organization</dt>
                  <dd>
                    {blog.organizationId ? (
                      <Link
                        href={`/admin/organization/${blog.organizationId}/manage`}
                        className="text-primary hover:underline"
                      >
                        {blog.organizationName ?? blog.organizationId}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">Platform (admin post)</span>
                    )}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-muted-foreground">Image URL</dt>
                  <dd>
                    {imageSource ? (
                      <code className="break-all rounded bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                        {imageSource}
                      </code>
                    ) : (
                      <span className="text-muted-foreground">Not set or invalid URL</span>
                    )}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </aside>
      </div>
    </section>
  );
};

export default AdminBlogDetail;
