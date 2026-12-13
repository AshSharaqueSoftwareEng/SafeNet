"use client";
import React, { useState, useEffect, useRef } from "react";
import { Eye, Calendar, Building2, Loader2, ArrowLeft, Globe } from "lucide-react";
import { blogService } from "../../services/blogService";
import { Blog } from "../../types";
import api from "../../lib/api";

interface PublicBlogPageProps {
  blogId: string;
  onBack?: () => void;
}

export default function PublicBlogPage({ blogId, onBack }: PublicBlogPageProps) {
  const [blog, setBlog]       = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [is403, setIs403]     = useState(false);

  const standalone = !onBack;
  const readFiredRef = useRef(false);

  useEffect(() => {
    blogService.getPublicById(blogId)
      .then(res => { if (res.success) setBlog(res.data); })
      .catch(err => {
        if (err.message.includes("not publicly accessible")) setIs403(true);
        else setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [blogId]);

  // Fire a read event after 30 seconds on page — silently ignored if not logged in
  useEffect(() => {
    if (!blogId || readFiredRef.current) return;
    const timer = setTimeout(() => {
      if (readFiredRef.current) return;
      readFiredRef.current = true;
      api.post(`/blog/${blogId}/read`, {}, { withCredentials: true }).catch(() => {});
    }, 30_000);
    return () => clearTimeout(timer);
  }, [blogId]);

  const outerCls = standalone
    ? "min-h-screen w-full bg-[#0d0523]"
    : "flex-1 overflow-auto bg-[#0d0523]";

  if (loading) {
    return (
      <div className={`${outerCls} flex items-center justify-center`}>
        <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
        <span className="ml-3 text-white/50 text-sm">Loading blog…</span>
      </div>
    );
  }

  if (is403) {
    return (
      <div className={`${outerCls} flex items-center justify-center p-6`}>
        <div className="bg-white/5 border border-white/8 rounded-2xl p-10 max-w-md w-full text-center">
          <div className="w-14 h-14 bg-white/5 border border-white/8 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl">
            🔒
          </div>
          <h1 className="text-lg font-bold text-white mb-2">Private Blog</h1>
          <p className="text-white/40 text-sm leading-relaxed">
            This blog is not publicly accessible. It may be restricted to organization members only.
          </p>
          {onBack && (
            <button
              onClick={onBack}
              className="mt-6 px-6 py-2.5 bg-linear-to-r from-violet-600 to-fuchsia-600 text-white rounded-xl font-semibold text-sm"
            >
              ← Go Back
            </button>
          )}
          {standalone && <p className="mt-4 text-xs text-white/20">You can close this tab.</p>}
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className={`${outerCls} flex items-center justify-center p-6`}>
        <div className="bg-white/5 border border-white/8 rounded-2xl p-10 max-w-md w-full text-center">
          <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl">
            ⚠️
          </div>
          <h1 className="text-lg font-bold text-white mb-2">Blog Not Found</h1>
          <p className="text-white/40 text-sm">{error ?? "This blog does not exist."}</p>
          {onBack && (
            <button
              onClick={onBack}
              className="mt-6 px-6 py-2.5 bg-linear-to-r from-violet-600 to-fuchsia-600 text-white rounded-xl font-semibold text-sm"
            >
              ← Go Back
            </button>
          )}
        </div>
      </div>
    );
  }

  const orgName = (blog as any).organizationName as string | null;

  return (
    <div className={outerCls}>
      {/* Hero banner */}
      <div className="bg-linear-to-br from-[#1a093b] via-violet-900/50 to-[#0d0a1f] border-b border-white/6">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-8 py-8 lg:py-12">

          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-white/40 hover:text-white mb-6 text-sm transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Blogs
            </button>
          )}

          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className="inline-flex items-center gap-1.5 bg-violet-500/20 text-violet-300 border border-violet-500/20 text-xs font-semibold px-3 py-1 rounded-full">
              <Globe className="w-3 h-3" /> Public
            </span>
            {blog.category && (
              <span className="inline-block bg-white/8 text-white/50 border border-white/10 text-xs font-semibold px-3 py-1 rounded-full">
                {blog.category}
              </span>
            )}
          </div>

          <div className="text-4xl mb-4">{blog.image}</div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3 leading-tight">
            {blog.title}
          </h1>

          <p className="text-white/50 text-sm sm:text-base leading-relaxed mb-6 max-w-2xl">
            {blog.excerpt}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-white/30">
            <span className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" /> {blog.author}
            </span>
            {orgName && <span>· {orgName}</span>}
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(blog.createdAt).toLocaleDateString("en-US", {
                year: "numeric", month: "long", day: "numeric",
              })}
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" /> {(blog.readCount ?? 0) + 1} reads
            </span>
          </div>
        </div>
      </div>

      {/* Article body */}
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-8 py-8 lg:py-10">
        <article className="bg-white/3 border border-white/6 rounded-2xl p-6 sm:p-8 lg:p-10 mb-6">
          {blog.content.split(/\n\n+/).map((para, i) => (
            <p key={i} className="text-white/65 text-sm sm:text-base leading-relaxed mb-5 last:mb-0">
              {para}
            </p>
          ))}
        </article>

        {/* Footer */}
        <div className="bg-white/3 border border-white/6 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] text-white/25 font-semibold mb-1 uppercase tracking-wide">Written by</p>
            <p className="text-white font-bold text-sm">{blog.author}</p>
            {orgName && <p className="text-xs text-white/30 mt-0.5">{orgName}</p>}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigator.clipboard?.writeText(
                standalone
                  ? window.location.href
                  : `${window.location.origin}/blog/${blogId}`
              )}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 text-white/50 hover:text-white hover:bg-white/10 rounded-xl font-semibold transition-all text-sm"
            >
              Copy Link
            </button>
            {onBack && (
              <button
                onClick={onBack}
                className="flex items-center gap-2 px-5 py-2 bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl font-semibold transition-all shadow-md shadow-violet-900/40 text-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> More Blogs
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
