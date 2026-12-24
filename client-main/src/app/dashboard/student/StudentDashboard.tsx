"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Search, Eye, LogOut,
  Menu, X, BookOpen, Brain, Bell,
  ChevronRight, Check, GraduationCap, Trophy,
  Star, Award, Play, MessageSquare, Home,
  ShieldCheck, Zap, TrendingUp,
} from "lucide-react";
import { Blog, Quiz } from "@/types/index";
import { blogService } from "@/services/blogService";
import { quizService } from "@/services/quizService";
import PublicBlogPage from "@/components/org-dashboard/publicBlogPage";
import PublicQuizPage from "@/components/org-dashboard/publicQuizPage";
import StudentChat from "@/components/student/StudentChat";
import { logout } from "@/lib/logout";

type ActiveView = "home" | "blog" | "quiz" | "chat";

const NAV_ITEMS = [
  { key: "home"  as ActiveView, label: "Home",     icon: Home },
  { key: "blog"  as ActiveView, label: "Blogs",    icon: BookOpen },
  { key: "quiz"  as ActiveView, label: "Quizzes",  icon: Brain },
  { key: "chat"  as ActiveView, label: "Messages", icon: MessageSquare },
] as const;

// ─── Top Navigation Bar ──────────────────────────────────────────────────────
interface TopNavProps {
  activeView: ActiveView;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  onNavigate: (view: ActiveView) => void;
}

function TopNav({ activeView, setSidebarOpen, onNavigate }: TopNavProps) {
  const handleLogout = () => logout();

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0d0523]/90 backdrop-blur-md border-b border-white/6">
      <div className="flex items-center gap-4 px-4 sm:px-6 h-14">
        {/* Mobile menu */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden w-8 h-8 flex items-center justify-center text-white/40 hover:text-white rounded-lg hover:bg-white/10 transition-all"
        >
          <Menu className="w-4.5 h-4.5" />
        </button>

        {/* Brand */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-linear-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-md shadow-violet-900/50">
            <GraduationCap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-[14px] font-bold text-violet-200 hidden sm:block">SafeLearn</span>
        </div>

        {/* Nav tabs */}
        <nav className="flex items-center gap-0.5 ml-2 sm:ml-4">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const active = activeView === key;
            return (
              <button
                key={key}
                onClick={() => onNavigate(key)}
                className={`flex items-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-lg text-[12px] sm:text-[13px] font-medium transition-all ${
                  active
                    ? "bg-violet-500/15 text-violet-200"
                    : "text-white/40 hover:text-white/70 hover:bg-white/5"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? "text-violet-300" : ""}`} />
                <span className="hidden xs:inline sm:inline">{label}</span>
                {active && <span className="w-1 h-1 rounded-full bg-violet-400 shrink-0 hidden sm:block" />}
              </button>
            );
          })}
        </nav>

        <div className="flex-1" />

        {/* Right side */}
        <div className="flex items-center gap-2">
          <button className="relative w-8 h-8 flex items-center justify-center text-white/40 hover:text-white rounded-lg hover:bg-white/10 transition-all">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-violet-400" />
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium text-red-400/70 hover:text-red-300 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:block">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

// ─── Mobile Sidebar (for small screens) ─────────────────────────────────────
function MobileSidebar({ activeView, sidebarOpen, setSidebarOpen, onNavigate }: {
  activeView: ActiveView; sidebarOpen: boolean; setSidebarOpen: (v: boolean) => void; onNavigate: (view: ActiveView) => void;
}) {
  const handleLogout = () => logout();

  if (!sidebarOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={() => setSidebarOpen(false)} />
      <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-[#0d0523] border-r border-white/6 flex flex-col">
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-linear-to-br from-violet-500 to-purple-700 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="text-[15px] font-bold text-violet-200">SafeLearn</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="w-7 h-7 flex items-center justify-center text-white/40 hover:text-white rounded-lg hover:bg-white/10 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const active = activeView === key;
            return (
              <button key={key} onClick={() => { onNavigate(key); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all ${active ? "bg-violet-500/15 text-violet-200" : "text-white/40 hover:text-white/80 hover:bg-white/5"}`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-violet-300" : ""}`} />
                {label}
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/6">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-red-400/60 hover:text-red-300 hover:bg-red-500/10 transition-all">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}

// ─── Layout ─────────────────────────────────────────────────────────────────
interface LayoutProps {
  children: React.ReactNode;
  activeView: ActiveView;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  onNavigate: (view: ActiveView) => void;
}

function Layout({ children, activeView, sidebarOpen, setSidebarOpen, onNavigate }: LayoutProps) {
  return (
    <div className="min-h-screen bg-[#0d0523] flex flex-col overflow-x-hidden">
      <TopNav activeView={activeView} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} onNavigate={onNavigate} />
      <MobileSidebar activeView={activeView} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} onNavigate={onNavigate} />
      <div className="flex-1 flex flex-col min-w-0">
        {children}
      </div>
    </div>
  );
}

// ─── Featured Blog Card (large hero card) ────────────────────────────────────
function FeaturedBlogCard({ blog, onRead }: { blog: Blog; onRead: () => void }) {
  return (
    <div
      onClick={onRead}
      className="group relative bg-white/5 border border-white/8 rounded-2xl hover:border-violet-500/30 hover:bg-white/7 transition-all duration-200 cursor-pointer overflow-hidden flex flex-col sm:flex-row"
    >
      <div className="absolute inset-0 bg-linear-to-br from-violet-500/5 to-fuchsia-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="h-24 sm:h-auto sm:w-48 lg:w-56 bg-linear-to-br from-violet-500/20 to-fuchsia-600/20 border-b sm:border-b-0 sm:border-r border-white/8 flex items-center justify-center p-6 shrink-0">
        <div className="text-4xl sm:text-5xl">{blog.image || "📝"}</div>
      </div>
      <div className="relative p-5 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-2">
          <Star className="w-3 h-3 text-fuchsia-400 fill-fuchsia-400" />
          <span className="text-[10px] font-bold tracking-widest uppercase text-fuchsia-400/80">Featured</span>
        </div>
        <span className="self-start text-[10px] font-semibold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/20 mb-2">
          {blog.category || "General"}
        </span>
        <h3 className="font-bold text-[15px] text-white/90 group-hover:text-violet-200 transition-colors leading-snug mb-2">
          {blog.title}
        </h3>
        <p className="text-[12px] text-white/45 line-clamp-2 flex-1 mb-4">{blog.excerpt}</p>
        <div className="flex items-center justify-between pt-3 border-t border-white/6">
          <span className="text-[11px] text-white/30 flex items-center gap-1.5">
            <Eye className="w-3 h-3" /> {blog.readCount} reads
          </span>
          <span className="text-[12px] text-violet-300 font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
            Read article <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Compact Blog Row (list style) ───────────────────────────────────────────
function BlogRow({ blog, onRead, index }: { blog: Blog; onRead: () => void; index: number }) {
  return (
    <div
      onClick={onRead}
      className="group flex items-center gap-4 p-4 bg-white/3 hover:bg-white/6 border border-white/6 hover:border-white/12 rounded-xl transition-all cursor-pointer"
    >
      <span className="text-[11px] font-bold text-white/20 w-5 shrink-0 text-center">{index + 1}</span>
      <div className="w-9 h-9 rounded-lg bg-linear-to-br from-violet-500/20 to-purple-700/20 border border-white/8 flex items-center justify-center shrink-0 text-base">
        {blog.image || "📝"}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-[13px] font-semibold text-white/80 group-hover:text-violet-300 transition-colors truncate">{blog.title}</h3>
        <span className="text-[10px] text-white/35">{blog.category}</span>
      </div>
      <div className="shrink-0 flex items-center gap-3">
        <span className="text-[11px] text-white/25 hidden sm:flex items-center gap-1">
          <Eye className="w-3 h-3" /> {blog.readCount}
        </span>
        <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all" />
      </div>
    </div>
  );
}

// ─── Skeleton loaders ────────────────────────────────────────────────────────
function SkeletonFeatured() {
  return (
    <div className="bg-white/5 border border-white/8 rounded-2xl flex animate-pulse h-40">
      <div className="w-48 bg-white/5 rounded-l-2xl shrink-0" />
      <div className="p-5 flex-1 space-y-3">
        <div className="h-3 w-20 bg-white/8 rounded-full" />
        <div className="h-5 w-3/4 bg-white/8 rounded" />
        <div className="h-3 w-full bg-white/6 rounded" />
        <div className="h-3 w-5/6 bg-white/6 rounded" />
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 p-4 bg-white/3 border border-white/6 rounded-xl animate-pulse">
      <div className="w-5 h-3 bg-white/8 rounded" />
      <div className="w-9 h-9 bg-white/8 rounded-lg shrink-0" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3.5 w-2/3 bg-white/8 rounded" />
        <div className="h-2.5 w-1/4 bg-white/6 rounded" />
      </div>
    </div>
  );
}

function SkeletonQuizCard() {
  return (
    <div className="bg-white/5 border border-white/8 rounded-2xl p-5 animate-pulse">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 bg-white/8 rounded-xl shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-full bg-white/8 rounded" />
          <div className="h-3 w-2/3 bg-white/6 rounded" />
        </div>
      </div>
      <div className="h-2 bg-white/6 rounded-full mb-4" />
      <div className="h-10 bg-white/8 rounded-xl" />
    </div>
  );
}

// ─── Quiz Card (progress-style) ──────────────────────────────────────────────
function QuizCard({ quiz, onTake, completed }: { quiz: Quiz; onTake: () => void; completed?: boolean }) {
  const total = quiz.totalQuestions ?? 0;

  return (
    <div
      onClick={() => !completed && onTake()}
      className={`group relative bg-white/5 border border-white/8 rounded-2xl overflow-hidden transition-all duration-200 flex flex-col ${
        !completed ? "hover:border-violet-500/30 hover:bg-white/7 cursor-pointer" : "opacity-70"
      }`}
    >
      <div className={`h-0.5 w-full ${completed ? "bg-emerald-500/40" : "bg-linear-to-r from-violet-500 via-fuchsia-500 to-violet-500"}`} />

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start gap-3 mb-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${completed ? "bg-emerald-500/15" : "bg-violet-500/15 group-hover:bg-violet-500/20 transition-colors"}`}>
            {completed ? <Check className="w-5 h-5 text-emerald-300" /> : <Brain className="w-5 h-5 text-violet-300" />}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[13px] text-white/80 group-hover:text-violet-200 transition-colors line-clamp-2 leading-snug">
              {quiz.title || "Untitled Quiz"}
            </h3>
            {quiz.description && (
              <p className="text-[11px] text-white/35 mt-0.5 line-clamp-1">{quiz.description}</p>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[10px] text-white/30">{quiz.category || "General"}</span>
          <span className="text-[10px] text-white/30">{total} {total === 1 ? "Q" : "Qs"}</span>
        </div>
        <div className="h-1.5 bg-white/8 rounded-full overflow-hidden mb-4">
          <div className={`h-full rounded-full transition-all ${completed ? "w-full bg-emerald-400" : "w-0 group-hover:w-1/4 bg-linear-to-r from-violet-500 to-fuchsia-500"}`} />
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); if (!completed) onTake(); }}
          disabled={completed}
          className={`mt-auto w-full py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
            completed
              ? "bg-emerald-500/15 text-emerald-300 cursor-default"
              : "bg-violet-600 hover:bg-violet-500 text-white shadow-md shadow-violet-900/30"
          }`}
        >
          {completed ? <><Check className="w-4 h-4" /> Done</> : <><Play className="w-4 h-4" /> Start Quiz</>}
        </button>
      </div>
    </div>
  );
}

// ─── Pagination ──────────────────────────────────────────────────────────────
function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex flex-wrap justify-center gap-2 mt-8">
      {Array.from({ length: totalPages }).map((_, i) => (
        <button
          key={i}
          onClick={() => onChange(i + 1)}
          className={`w-9 h-9 rounded-lg font-semibold text-sm transition-all ${
            page === i + 1
              ? "bg-violet-600 text-white shadow-lg shadow-violet-900/40"
              : "bg-white/5 border border-white/8 text-white/50 hover:bg-white/10 hover:text-white"
          }`}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}

// ─── Blog View ────────────────────────────────────────────────────────────────
function BlogView({ sidebarOpen, setSidebarOpen }: { sidebarOpen: boolean; setSidebarOpen: (v: boolean) => void }) {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [readingBlogId, setReadingBlogId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const LIMIT = 9;

  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchBlogs = useCallback(async (searchTerm: string, currentPage: number) => {
    try {
      setLoading(true);
      setError(null);
      const res = await blogService.getAll({ search: searchTerm || undefined, page: currentPage, limit: LIMIT });
      if (res.success) {
        setBlogs(res.data.filter(b => (b as any).isPublic !== false));
        setTotalPages(res.totalPages ?? 1);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBlogs(search, page); }, [search, page, fetchBlogs]);

  if (readingBlogId) {
    return <PublicBlogPage blogId={readingBlogId} onBack={() => setReadingBlogId(null)} />;
  }

  const [featured, ...rest] = blogs;

  return (
    <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 min-w-0">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
        <div className="flex-1">
          <h1 className="text-xl font-bold text-white">Blogs</h1>
          <p className="text-[12px] text-white/40 mt-0.5">Discover articles from cybersecurity organizations</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 w-3.5 h-3.5" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search blogs…"
            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40 text-white placeholder:text-white/25 text-sm transition-all"
          />
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{error}</div>
      )}

      {/* Featured + list layout */}
      {loading ? (
        <div className="space-y-3">
          <SkeletonFeatured />
          {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
        </div>
      ) : blogs.length === 0 ? (
        <div className="text-center py-20 bg-white/3 border border-white/7 rounded-2xl">
          <BookOpen className="w-8 h-8 text-white/15 mx-auto mb-3" />
          <p className="text-white/40 text-sm">{search ? `No results for "${search}"` : "No blogs available yet"}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {page === 1 && featured && (
            <FeaturedBlogCard blog={featured} onRead={() => setReadingBlogId(featured.id)} />
          )}
          {(page === 1 ? rest : blogs).map((blog, i) => (
            <BlogRow key={blog.id} blog={blog} onRead={() => setReadingBlogId(blog.id)} index={page === 1 ? i + 1 : i} />
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}

// ─── Quiz View ────────────────────────────────────────────────────────────────
function QuizView({ sidebarOpen, setSidebarOpen }: { sidebarOpen: boolean; setSidebarOpen: (v: boolean) => void }) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [completedQuizIds, setCompletedQuizIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [takingQuizId, setTakingQuizId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const LIMIT = 9;

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await quizService.getAll({ page, limit: LIMIT });
        if (res.success) {
          setQuizzes(res.data);
          setTotalPages(res.totalPages ?? 1);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, [page]);

  const handleQuizComplete = (quizId: string) => {
    setCompletedQuizIds(prev => new Set([...prev, quizId]));
  };

  const stats = useMemo(() => ({
    total: quizzes.length,
    completed: completedQuizIds.size,
    available: quizzes.length - completedQuizIds.size,
  }), [quizzes, completedQuizIds]);

  if (takingQuizId) {
    return (
      <PublicQuizPage
        quizId={takingQuizId}
        onBack={() => { setTakingQuizId(null); handleQuizComplete(takingQuizId); }}
      />
    );
  }

  return (
    <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white">Quizzes</h1>
        <p className="text-[12px] text-white/40 mt-0.5">Test your cybersecurity knowledge</p>
      </div>

      {/* Progress banner */}
      <div className="relative mb-8 p-5 bg-white/4 border border-white/8 rounded-2xl overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-r from-violet-500/8 to-fuchsia-500/5" />
        <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-violet-500/20 to-fuchsia-600/20 border border-white/10 flex items-center justify-center shrink-0">
              <Trophy className="w-7 h-7 text-fuchsia-300" />
            </div>
            <div>
              <p className="text-[12px] text-white/40 font-medium">Your progress</p>
              <p className="text-2xl font-bold text-white">{stats.completed} <span className="text-white/30 text-base font-normal">/ {stats.total}</span></p>
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] text-white/35">{stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100)}% complete</span>
              <span className="text-[11px] text-violet-300">{stats.available} remaining</span>
            </div>
            <div className="h-2 bg-white/8 rounded-full overflow-hidden">
              <div
                className="h-full bg-linear-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-500"
                style={{ width: `${stats.total === 0 ? 0 : (stats.completed / stats.total) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{error}</div>
      )}

      {/* Available quizzes */}
      <div className="mb-10">
        <h2 className="text-[13px] font-bold text-white/60 uppercase tracking-widest mb-4">Available</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonQuizCard key={i} />)
            : quizzes.filter(q => !completedQuizIds.has(q.id)).length === 0
            ? (
              <div className="col-span-full text-center py-12 bg-white/3 border border-white/7 rounded-2xl">
                <Award className="w-7 h-7 text-white/15 mx-auto mb-2" />
                <p className="text-white/40 text-sm">All quizzes completed — great work!</p>
              </div>
            )
            : quizzes
              .filter(q => !completedQuizIds.has(q.id))
              .map(quiz => (
                <QuizCard key={quiz.id} quiz={quiz} onTake={() => setTakingQuizId(quiz.id)} />
              ))}
        </div>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      {/* Completed quizzes */}
      {completedQuizIds.size > 0 && (
        <div>
          <h2 className="text-[13px] font-bold text-white/60 uppercase tracking-widest mb-4 flex items-center gap-2">
            Completed
            <span className="text-[11px] normal-case bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-semibold">
              {completedQuizIds.size}
            </span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {quizzes.filter(q => completedQuizIds.has(q.id)).map(quiz => (
              <QuizCard key={quiz.id} quiz={quiz} onTake={() => {}} completed={true} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Home View ────────────────────────────────────────────────────────────────
function HomeView({ onNavigate, studentId }: { onNavigate: (v: ActiveView) => void; studentId: number | null }) {
  const [blogs, setBlogs]   = useState<Blog[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      blogService.getAll({ limit: 3 }),
      quizService.getAll({ limit: 3 }),
    ]).then(([b, q]) => {
      setBlogs((b.data ?? []).filter((x: any) => x.isPublic !== false).slice(0, 3));
      setQuizzes(q.data ?? []);
    }).finally(() => setLoading(false));
  }, []);

  const safetyTips = [
    { icon: "🔐", title: "Use strong passwords", desc: "Mix letters, numbers and symbols. Never reuse." },
    { icon: "🎣", title: "Spot phishing emails", desc: "Check sender addresses and hover links before clicking." },
    { icon: "🔄", title: "Keep software updated", desc: "Updates patch security holes attackers exploit." },
  ];

  return (
    <div className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 min-w-0 space-y-8">

      {/* ── Welcome banner ── */}
      <div className="relative rounded-2xl overflow-hidden bg-linear-to-br from-violet-600/30 via-purple-600/20 to-fuchsia-600/10 border border-violet-500/20 p-6 sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-500/10 via-transparent to-transparent pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/25">Student Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">Welcome back 👋</h1>
            <p className="text-sm text-white/50">Continue your cybersecurity learning journey.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => onNavigate("blog")} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-500 text-white text-sm font-semibold transition-colors">
              <BookOpen className="w-4 h-4" /> Read Blogs
            </button>
            <button onClick={() => onNavigate("quiz")} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 text-white text-sm font-semibold transition-colors">
              <Brain className="w-4 h-4" /> Take Quiz
            </button>
          </div>
        </div>
      </div>

      {/* ── Quick stats ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Blogs Available", value: loading ? "—" : blogs.length + "+", icon: BookOpen, color: "from-violet-500/20 to-violet-600/10", iconColor: "text-violet-400" },
          { label: "Quizzes",         value: loading ? "—" : quizzes.length,      icon: Brain,    color: "from-blue-500/20 to-blue-600/10",   iconColor: "text-blue-400" },
          { label: "Completed",       value: completedIds.size,                   icon: Trophy,   color: "from-amber-500/20 to-amber-600/10", iconColor: "text-amber-400" },
          { label: "Safety Tips",     value: safetyTips.length,                   icon: ShieldCheck, color: "from-emerald-500/20 to-emerald-600/10", iconColor: "text-emerald-400" },
        ].map(({ label, value, icon: Icon, color, iconColor }) => (
          <div key={label} className={`bg-linear-to-br ${color} border border-white/8 rounded-2xl p-4`}>
            <div className={`w-8 h-8 rounded-lg bg-white/8 flex items-center justify-center mb-3 ${iconColor}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-xs text-white/40 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ── Recent blogs ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-white/70 uppercase tracking-wider">Latest Blogs</h2>
            <button onClick={() => onNavigate("blog")} className="text-xs text-violet-400 hover:text-violet-300 font-medium flex items-center gap-1">
              View all <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2">
            {loading ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 bg-white/4 rounded-xl animate-pulse" />
            )) : blogs.length === 0 ? (
              <div className="text-center py-8 text-white/30 text-sm bg-white/3 rounded-xl">No blogs yet</div>
            ) : blogs.map((b) => (
              <button key={b.id} onClick={() => onNavigate("blog")}
                className="w-full flex items-center gap-3 p-3.5 bg-white/4 hover:bg-white/7 border border-white/6 hover:border-white/12 rounded-xl transition-all text-left group">
                <div className="w-9 h-9 rounded-lg bg-violet-500/15 flex items-center justify-center shrink-0 text-base">{b.image || "📝"}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white/80 group-hover:text-violet-300 transition-colors truncate">{b.title}</p>
                  <p className="text-xs text-white/35">{b.category}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-violet-400 shrink-0 transition-colors" />
              </button>
            ))}
          </div>
        </div>

        {/* ── Available quizzes ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-white/70 uppercase tracking-wider">Quizzes</h2>
            <button onClick={() => onNavigate("quiz")} className="text-xs text-violet-400 hover:text-violet-300 font-medium flex items-center gap-1">
              View all <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2">
            {loading ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 bg-white/4 rounded-xl animate-pulse" />
            )) : quizzes.length === 0 ? (
              <div className="text-center py-8 text-white/30 text-sm bg-white/3 rounded-xl">No quizzes yet</div>
            ) : quizzes.map((q) => (
              <button key={q.id} onClick={() => onNavigate("quiz")}
                className="w-full flex items-center gap-3 p-3.5 bg-white/4 hover:bg-white/7 border border-white/6 hover:border-white/12 rounded-xl transition-all text-left group">
                <div className="w-9 h-9 rounded-lg bg-blue-500/15 flex items-center justify-center shrink-0">
                  <Brain className="w-4 h-4 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white/80 group-hover:text-blue-300 transition-colors truncate">{q.title}</p>
                  <p className="text-xs text-white/35">{q.totalQuestions} questions · {q.category}</p>
                </div>
                <div className="shrink-0 px-2 py-1 rounded-lg bg-blue-500/15 text-blue-400 text-xs font-semibold">Start</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Safety tips ── */}
      <div>
        <h2 className="text-sm font-bold text-white/70 uppercase tracking-wider mb-3">Quick Safety Tips</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {safetyTips.map(({ icon, title, desc }) => (
            <div key={title} className="bg-white/4 border border-white/8 rounded-2xl p-4 flex gap-3">
              <span className="text-2xl shrink-0">{icon}</span>
              <div>
                <p className="text-sm font-semibold text-white/80 mb-0.5">{title}</p>
                <p className="text-xs text-white/40 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

// ─── Chat View ────────────────────────────────────────────────────────────────
function ChatView({ studentId, orgId }: { studentId: number | null; orgId: string | null }) {
  const [resolvedStudentId, setResolvedStudentId] = useState<number | null>(studentId);
  const [resolvedOrgId, setResolvedOrgId]         = useState<string | null>(orgId);
  const [fetching, setFetching] = useState(false);
  const [error, setError]       = useState<string | null>(null);

  // If cookies were missing (old session), fetch from /api/user/me
  useEffect(() => {
    setResolvedStudentId(studentId);
    setResolvedOrgId(orgId);
  }, [studentId, orgId]);

  useEffect(() => {
    if (resolvedStudentId && resolvedOrgId) return; // already have them
    setFetching(true);
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/user/me`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        const u = data?.data;
        if (u?.user_id)        setResolvedStudentId(u.user_id);
        if (u?.organizationId) setResolvedOrgId(u.organizationId);
        if (!u?.user_id || !u?.organizationId) setError("Chat is only available for students assigned to an organisation.");
      })
      .catch(() => setError("Could not load your profile. Please refresh."))
      .finally(() => setFetching(false));
  }, [resolvedStudentId, resolvedOrgId]);

  if (fetching) return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20">
      <div className="w-10 h-10 rounded-2xl bg-violet-500/15 flex items-center justify-center animate-pulse">
        <MessageSquare className="w-5 h-5 text-violet-400" />
      </div>
      <p className="text-white/30 text-sm">Loading messages…</p>
    </div>
  );

  if (error || !resolvedStudentId || !resolvedOrgId) return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20 px-4 text-center">
      <MessageSquare className="w-8 h-8 text-white/15" />
      <p className="text-white/40 text-sm">{error ?? "Messages are available once you're assigned to an organisation."}</p>
    </div>
  );

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white">Messages</h1>
        <p className="text-[12px] text-white/40 mt-0.5">Chat with your supervisors and view announcements</p>
      </div>
      <StudentChat studentId={resolvedStudentId} orgId={resolvedOrgId} />
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────
export default function StudentDashboard() {
  const [activeView, setActiveView] = useState<ActiveView>("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [studentId, setStudentId] = useState<number | null>(null);
  const [orgId, setOrgId] = useState<string | null>(null);

  useEffect(() => {
    // Read studentId and orgId from cookies (set by backend on login)
    const get = (name: string) => {
      const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
      return match ? decodeURIComponent(match[1]) : null;
    };
    const sid = get("studentId");
    const oid = get("orgId");
    if (sid) setStudentId(parseInt(sid, 10));
    if (oid) setOrgId(oid);
  }, []);

  return (
    <Layout
      activeView={activeView}
      sidebarOpen={sidebarOpen}
      setSidebarOpen={setSidebarOpen}
      onNavigate={setActiveView}
    >
      {activeView === "home" && (
        <HomeView onNavigate={setActiveView} studentId={studentId} />
      )}
      {activeView === "blog" && (
        <BlogView sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      )}
      {activeView === "quiz" && (
        <QuizView sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      )}
      {activeView === "chat" && (
        <ChatView studentId={studentId} orgId={orgId} />
      )}
    </Layout>
  );
}
