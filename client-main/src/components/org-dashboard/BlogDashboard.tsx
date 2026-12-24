"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Eye,
  Trash2,
  Building2,
  Menu,
  Calendar,
  TrendingUp,
  ChevronRight,
  Plus,
  FileText,
} from "lucide-react";
import { Blog } from "../../types/index";
import { blogService } from "../../services/blogService";
import AddBlogForm from "./AddBlog";
import PublicBlogPage from "./publicBlogPage";

interface BlogDashboardProps {
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
}

type View = "list" | "add" | "read";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns true when the string looks like a URL or placeholder path */
function isUrl(value: string): boolean {
  if (!value) return false;
  return (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("/") ||
    value.includes("placeholder") ||
    value.includes("600x400") ||
    value.includes(".png") ||
    value.includes(".jpg") ||
    value.includes(".jpeg") ||
    value.includes(".webp") ||
    value.includes(".gif") ||
    value.includes(".svg")
  );
}

/** Renders the blog "image" field safely — emoji → show as text, URL → <img>, fallback → icon */
function BlogThumb({ value }: { value?: string | null }) {
  if (value && !isUrl(value) && [...value].length <= 4) {
    // It's an emoji or short symbol
    return (
      <div className="w-14 h-14 bg-violet-100 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-500/20 rounded-xl flex items-center justify-center text-2xl shrink-0 select-none">
        {value}
      </div>
    );
  }

  if (value && isUrl(value)) {
    return (
      <div className="w-14 h-14 rounded-xl shrink-0 overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={value}
          alt=""
          className="w-full h-full object-cover"
          onError={(e) => {
            // If image fails, swap to fallback icon container
            const el = e.currentTarget.parentElement!;
            e.currentTarget.remove();
            el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-slate-300 m-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>`;
          }}
        />
      </div>
    );
  }

  // Fallback: generic document icon
  return (
    <div className="w-14 h-14 bg-slate-100 dark:bg-white/8 border border-slate-200 dark:border-white/10 rounded-xl flex items-center justify-center shrink-0">
      <FileText className="w-6 h-6 text-slate-300 dark:text-white/25" />
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function SkeletonBlogCard() {
  return (
    <div className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/8 rounded-2xl p-5 sm:p-6 animate-pulse">
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 bg-slate-200 dark:bg-white/8 rounded-xl shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-1/3 bg-slate-200 dark:bg-white/8 rounded" />
          <div className="h-5 w-3/4 bg-slate-200 dark:bg-white/8 rounded" />
          <div className="h-3 w-full bg-slate-200 dark:bg-white/8 rounded" />
          <div className="h-3 w-2/3 bg-slate-200 dark:bg-white/8 rounded" />
        </div>
      </div>
      <div className="flex justify-between pt-4 mt-4 border-t border-slate-200 dark:border-white/6">
        <div className="h-3 w-24 bg-slate-200 dark:bg-white/8 rounded" />
        <div className="h-3 w-16 bg-slate-200 dark:bg-white/8 rounded" />
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function BlogDashboard({
  sidebarOpen,
  setSidebarOpen,
}: BlogDashboardProps) {
  const [view, setView] = useState<View>("list");
  const [activeBlogId, setActiveBlogId] = useState<string | null>(null);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [mostRead, setMostRead] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const LIMIT = 6;

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchBlogs = useCallback(
    async (currentPage: number, searchTerm: string) => {
      try {
        setLoading(true);
        setError(null);
        const res = await blogService.getAll({
          page: currentPage,
          limit: LIMIT,
          search: searchTerm || undefined,
        });
        if (res.success) {
          setBlogs(res.data);
          setTotalPages(res.totalPages ?? 1);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const fetchMostRead = async () => {
    try {
      const res = await blogService.getMostRead(5);
      if (res.success) setMostRead(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchBlogs(page, search);
  }, [page, search, fetchBlogs]);
  useEffect(() => {
    fetchMostRead();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this blog?")) return;
    try {
      await blogService.delete(id);
      setBlogs((prev) => prev.filter((b) => b.id !== id));
      setMostRead((prev) => prev.filter((b) => b.id !== id));
    } catch (err: any) {
      alert("Failed to delete blog: " + err.message);
    }
  };

  const handleReadBlog = (id: string) => {
    setActiveBlogId(id);
    setView("read");
  };
  const handleCreated = () => {
    setView("list");
    fetchBlogs(1, search);
    fetchMostRead();
  };

  if (view === "add")
    return (
      <AddBlogForm onBack={() => setView("list")} onCreated={handleCreated} />
    );
  if (view === "read" && activeBlogId)
    return (
      <PublicBlogPage blogId={activeBlogId} onBack={() => setView("list")} />
    );

  return (
    <main className="flex-1 overflow-auto bg-slate-50 dark:bg-[#0d0523]">
      {/* Mobile menu toggle */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-30 bg-white dark:bg-white/10 text-slate-700 dark:text-white p-2 rounded-lg border border-slate-200 dark:border-white/10 shadow-sm"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-1">
              Blog Posts
            </h1>
            <p className="text-sm text-slate-500 dark:text-white/40">
              Explore insights and updates from our organizations
            </p>
          </div>
          <button
            onClick={() => setView("add")}
            className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-violet-200 dark:shadow-violet-900/40 text-sm whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Add Blog
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6 max-w-lg">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-white/30 w-4 h-4" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search blog titles…"
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500/50 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/30 text-sm transition-all shadow-sm dark:shadow-none"
          />
          {searchInput && (
            <button
              onClick={() => setSearchInput("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-white/30 hover:text-slate-600 dark:hover:text-white/60 transition-colors text-xs"
            >
              ✕
            </button>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
          {/* Blog list */}
          <div className="lg:col-span-3 space-y-4">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <SkeletonBlogCard key={i} />
              ))
            ) : blogs.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-white/3 border border-slate-200 dark:border-white/7 rounded-2xl shadow-sm dark:shadow-none">
                <div className="w-14 h-14 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/8 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl">
                  📝
                </div>
                <p className="text-slate-500 dark:text-white/50 text-sm font-medium mb-1">
                  {search ? `No results for "${search}"` : "No blogs yet"}
                </p>
                {!search && (
                  <button
                    onClick={() => setView("add")}
                    className="mt-4 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-xl font-semibold text-sm"
                  >
                    Publish First Blog
                  </button>
                )}
              </div>
            ) : (
              <>
                {blogs.map((blog) => (
                  <div
                    key={blog.id}
                    onClick={() => handleReadBlog(blog.id)}
                    className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/8 rounded-2xl p-5 sm:p-6 hover:bg-slate-50 dark:hover:bg-white/8 hover:border-slate-300 dark:hover:border-white/15 transition-all duration-200 cursor-pointer group shadow-sm dark:shadow-none"
                  >
                    <div className="flex items-start gap-4">
                      {/* Safe image renderer */}
                      <BlogThumb value={blog.image} />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-white/35 mb-2 flex-wrap">
                          <Building2 className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{blog.author}</span>
                          {blog.category && (
                            <span className="ml-auto bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-500/20 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                              {blog.category}
                            </span>
                          )}
                        </div>
                        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1.5 group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">
                          {blog.title}
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-white/40 leading-relaxed line-clamp-2">
                          {blog.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-4 mt-4 border-t border-slate-100 dark:border-white/6">
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-slate-400 dark:text-white/30 flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5" />
                          {blog.readCount ?? 0} reads
                        </span>
                        <span className="text-xs text-slate-400 dark:text-white/30 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(blog.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReadBlog(blog.id);
                          }}
                          className="text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 font-semibold text-sm transition-colors"
                        >
                          Read More →
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(blog.id);
                          }}
                          className="p-1.5 text-slate-300 dark:text-white/25 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                          title="Delete blog"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex flex-wrap justify-center gap-2 pt-4">
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setPage(i + 1)}
                        className={`w-9 h-9 rounded-lg font-semibold text-sm transition-all ${
                          page === i + 1
                            ? "bg-violet-600 text-white shadow-lg shadow-violet-200 dark:shadow-violet-900/40"
                            : "bg-white dark:bg-white/5 border border-slate-200 dark:border-white/8 text-slate-500 dark:text-white/50 hover:bg-slate-50 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Most Read sidebar */}
          <aside className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/8 rounded-2xl p-5 h-fit lg:sticky lg:top-8 shadow-sm dark:shadow-none">
            <div className="flex items-center gap-2 mb-5">
              <TrendingUp className="w-4 h-4 text-violet-500 dark:text-violet-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Most Read
              </h3>
            </div>
            <div className="space-y-2">
              {mostRead.length === 0 ? (
                <p className="text-sm text-slate-400 dark:text-white/30 text-center py-6">
                  No data yet
                </p>
              ) : (
                mostRead.map((blog, index) => (
                  <div
                    key={blog.id}
                    onClick={() => handleReadBlog(blog.id)}
                    className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-white/8 transition-all cursor-pointer group"
                  >
                    <span className="shrink-0 w-7 h-7 bg-violet-100 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-500/20 rounded-lg flex items-center justify-center text-xs font-bold text-violet-600 dark:text-violet-300">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-600 dark:text-white/60 line-clamp-2 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                        {blog.title}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Eye className="w-3 h-3 text-slate-300 dark:text-white/25" />
                        <span className="text-[11px] text-slate-400 dark:text-white/30">
                          {blog.readCount ?? 0} reads
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-300 dark:text-white/20 group-hover:text-violet-500 dark:group-hover:text-violet-400 transition-colors mt-0.5" />
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
