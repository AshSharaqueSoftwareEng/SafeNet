"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CalendarDays, Globe, UserPen, UsersRound } from "lucide-react";
import type { BlogResponse } from "../types";

type BlogCardsClientProps = {
  blogs: BlogResponse[];
  from: "manage-blogs" | "admin-blogs";
};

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

const BlogCardsClient = ({ blogs, from }: BlogCardsClientProps) => {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {blogs.map((blog) => {
        const isOrganizationBlog = Boolean(blog.organizationId);
        return (
          <Link
            key={blog.id}
            href={`/admin/blogs/${blog.id}?from=${from}`}
            className="block"
          >
            <Card className="border-border/70 bg-background/60 transition-all duration-200 hover:border-primary/40 hover:shadow-md">
              <CardHeader className="space-y-1.5 pb-2 pt-3 px-3">
                <div className="flex items-center justify-between gap-1.5">
                  <Badge
                    variant="secondary"
                    className={
                      blog.isPublic
                        ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-200 text-[10px] px-1.5 py-0"
                        : "border border-amber-500/20 bg-amber-500/10 text-amber-200 text-[10px] px-1.5 py-0"
                    }
                  >
                    <Globe className="mr-0.5 h-3 w-3" />
                    {blog.isPublic ? "Public" : "Private"}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-border/70 bg-background/60 text-[10px] px-1.5 py-0"
                  >
                    {isOrganizationBlog ? (
                      <>
                        <UsersRound className="mr-0.5 h-3 w-3" />
                        Org
                      </>
                    ) : (
                      <>
                        <UserPen className="mr-0.5 h-3 w-3" />
                        Admin
                      </>
                    )}
                  </Badge>
                </div>
                <CardTitle className="line-clamp-2 text-sm leading-5">
                  {toLabelValue(blog.title)}
                </CardTitle>
                <CardDescription className="line-clamp-2 text-xs leading-4">
                  {toLabelValue(blog.excerpt)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-1.5 pb-3 px-3 text-xs">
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
                <span className="inline-flex text-xs font-medium text-primary hover:underline">
                  View in admin →
                </span>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
};

export default BlogCardsClient;
