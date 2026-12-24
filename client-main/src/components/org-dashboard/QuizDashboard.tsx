"use client";
import React, { useState, useEffect } from "react";
import {
  Brain,
  Menu,
  TrendingUp,
  ChevronRight,
  Eye,
  Trash2,
  X,
  Plus,
} from "lucide-react";
import { Quiz } from "../../types/index";
import { quizService } from "../../services/quizService";
import AddQuizForm from "./AddQuiz";
import PublicQuizPage from "./publicQuizPage";

interface QuizDashboardProps {
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
}

type View = "list" | "add" | "take";

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function SkeletonQuizCard() {
  return (
    <div className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/8 rounded-2xl p-5 animate-pulse">
      <div className="h-1 w-full bg-slate-200 dark:bg-white/8 rounded-full mb-4" />
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 bg-slate-200 dark:bg-white/8 rounded-lg" />
        <div className="h-3 w-20 bg-slate-200 dark:bg-white/8 rounded" />
        <div className="h-3 w-12 bg-slate-200 dark:bg-white/8 rounded ml-auto" />
      </div>
      <div className="h-5 w-full bg-slate-200 dark:bg-white/8 rounded mb-1" />
      <div className="h-5 w-3/4 bg-slate-200 dark:bg-white/8 rounded mb-4" />
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="h-14 bg-slate-200 dark:bg-white/8 rounded-xl" />
        <div className="h-14 bg-slate-200 dark:bg-white/8 rounded-xl" />
      </div>
      <div className="h-10 bg-slate-200 dark:bg-white/8 rounded-xl" />
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function QuizDashboard({ setSidebarOpen }: QuizDashboardProps) {
  const [view, setView] = useState<View>("list");
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [mostAttempted, setMostAttempted] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const LIMIT = 6;

  const fetchQuizzes = async (currentPage: number) => {
    try {
      setLoading(true);
      setError(null);
      const res = await quizService.getAll({ page: currentPage, limit: LIMIT });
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

  const fetchMostAttempted = async () => {
    try {
      const res = await quizService.getMostAttempted(5);
      if (res.success) setMostAttempted(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchQuizzes(page);
  }, [page]);
  useEffect(() => {
    fetchMostAttempted();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this quiz?")) return;
    try {
      await quizService.delete(id);
      setQuizzes((prev) => prev.filter((q) => q.id !== id));
      setMostAttempted((prev) => prev.filter((q) => q.id !== id));
      if (selectedQuiz?.id === id) setSelectedQuiz(null);
    } catch (err: any) {
      alert("Failed to delete quiz: " + err.message);
    }
  };

  const handleTakeQuiz = (id: string) => {
    setActiveQuizId(id);
    setView("take");
    setSelectedQuiz(null);
  };
  const handleCreated = () => {
    setView("list");
    fetchQuizzes(1);
    fetchMostAttempted();
  };

  if (view === "add")
    return (
      <AddQuizForm onBack={() => setView("list")} onCreated={handleCreated} />
    );
  if (view === "take" && activeQuizId)
    return (
      <PublicQuizPage quizId={activeQuizId} onBack={() => setView("list")} />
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

      {/* ── Detail modal ── */}
      {selectedQuiz && (
        <div className="fixed inset-0 bg-black/60 dark:bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d0523] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl max-w-lg w-full">
            {/* Modal header */}
            <div className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-[#1a093b] dark:via-violet-900/50 dark:to-[#0d0a1f] p-6 rounded-t-2xl relative border-b border-slate-200 dark:border-white/6">
              <button
                onClick={() => setSelectedQuiz(null)}
                className="absolute top-4 right-4 text-slate-400 dark:text-white/40 hover:text-slate-700 dark:hover:text-white p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-start gap-4 mb-5">
                <div className="w-12 h-12 bg-violet-100 dark:bg-violet-500/20 border border-violet-200 dark:border-violet-500/20 rounded-xl flex items-center justify-center shrink-0">
                  <Brain className="w-6 h-6 text-violet-600 dark:text-violet-300" />
                </div>
                <div className="flex-1 min-w-0 pt-1">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {selectedQuiz.title || "Untitled Quiz"}
                  </h2>
                  {selectedQuiz.description && (
                    <p className="text-sm text-slate-500 dark:text-white/40 mt-1 leading-relaxed">
                      {selectedQuiz.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  {
                    label: "Questions",
                    value: selectedQuiz.totalQuestions,
                    color: "text-violet-600 dark:text-violet-300",
                  },
                  {
                    label: "Attempts",
                    value: selectedQuiz.attempts,
                    color: "text-fuchsia-600 dark:text-fuchsia-300",
                  },
                  {
                    label: "Category",
                    value: selectedQuiz.category,
                    color: "text-blue-600 dark:text-blue-300",
                    small: true,
                  },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="bg-white dark:bg-white/8 border border-slate-200 dark:border-white/6 rounded-xl p-3 shadow-sm dark:shadow-none"
                  >
                    <p className="text-[10px] text-slate-400 dark:text-white/30 font-semibold uppercase tracking-wide mb-1">
                      {s.label}
                    </p>
                    <p
                      className={`${s.small ? "text-sm truncate" : "text-xl"} font-bold ${s.color}`}
                    >
                      {s.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal actions */}
            <div className="p-5 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => handleTakeQuiz(selectedQuiz.id)}
                className="flex-1 px-5 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-violet-200 dark:shadow-violet-900/40 flex items-center justify-center gap-2 text-sm"
              >
                <Eye className="w-4 h-4" /> Take Quiz
              </button>
              <button
                onClick={() => handleDelete(selectedQuiz.id)}
                className="px-5 py-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-1">
              Quiz Library
            </h1>
            <p className="text-sm text-slate-500 dark:text-white/40">
              Test your knowledge with engaging quizzes
            </p>
          </div>
          <button
            onClick={() => setView("add")}
            className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-violet-200 dark:shadow-violet-900/40 text-sm whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Create Quiz
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
          {/* ── Quiz grid ── */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <SkeletonQuizCard key={i} />
                ))}
              </div>
            ) : quizzes.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-white/3 border border-slate-200 dark:border-white/7 rounded-2xl shadow-sm dark:shadow-none">
                <div className="w-14 h-14 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/8 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl">
                  🧠
                </div>
                <p className="text-slate-500 dark:text-white/50 text-sm font-medium mb-4">
                  No quizzes yet
                </p>
                <button
                  onClick={() => setView("add")}
                  className="px-6 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-xl font-semibold text-sm"
                >
                  Create Your First Quiz
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {quizzes.map((quiz) => (
                    <div
                      key={quiz.id}
                      className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/8 rounded-2xl p-5 hover:bg-slate-50 dark:hover:bg-white/8 hover:border-slate-300 dark:hover:border-white/15 transition-all duration-200 group overflow-hidden shadow-sm dark:shadow-none"
                    >
                      {/* Top accent line */}
                      <div className="h-0.5 w-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-violet-500 rounded-full mb-4 opacity-40 group-hover:opacity-70 transition-opacity" />

                      {/* Category row */}
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 bg-violet-100 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-500/20 rounded-lg flex items-center justify-center shrink-0">
                          <Brain className="w-4 h-4 text-violet-600 dark:text-violet-300" />
                        </div>
                        <span className="text-xs text-slate-500 dark:text-white/40 font-medium truncate flex-1">
                          {quiz.category}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-500/20 shrink-0">
                          {quiz.totalQuestions} Q
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-4 group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors line-clamp-2 min-h-11">
                        {quiz.title || "Untitled Quiz"}
                      </h3>

                      {quiz.description && (
                        <p className="text-xs text-slate-500 dark:text-white/40 line-clamp-2 mb-4">
                          {quiz.description}
                        </p>
                      )}

                      {/* Stats */}
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="bg-slate-50 dark:bg-white/3 border border-slate-200 dark:border-white/6 rounded-xl p-3">
                          <p className="text-[10px] text-slate-400 dark:text-white/30 uppercase tracking-wide mb-1">
                            Questions
                          </p>
                          <p className="text-lg font-bold text-violet-600 dark:text-violet-300">
                            {quiz.totalQuestions}
                          </p>
                        </div>
                        <div className="bg-slate-50 dark:bg-white/3 border border-slate-200 dark:border-white/6 rounded-xl p-3">
                          <p className="text-[10px] text-slate-400 dark:text-white/30 uppercase tracking-wide mb-1">
                            Attempts
                          </p>
                          <p className="text-lg font-bold text-fuchsia-600 dark:text-fuchsia-300">
                            {quiz.attempts}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleTakeQuiz(quiz.id)}
                          className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold text-sm transition-all shadow-md shadow-violet-200 dark:shadow-violet-900/30"
                        >
                          Take Quiz →
                        </button>
                        <button
                          onClick={() => setSelectedQuiz(quiz)}
                          className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-white/50 hover:text-violet-600 dark:hover:text-violet-300 hover:border-violet-300 dark:hover:border-violet-500/30 hover:bg-violet-50 dark:hover:bg-violet-500/5 transition-all"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(quiz.id)}
                          className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-400 dark:text-white/30 hover:text-red-500 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-500/30 hover:bg-red-50 dark:hover:bg-red-500/5 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex flex-wrap justify-center gap-2">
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

          {/* ── Most Popular sidebar ── */}
          <aside className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/8 rounded-2xl p-5 h-fit lg:sticky lg:top-8 shadow-sm dark:shadow-none">
            <div className="flex items-center gap-2 mb-5">
              <TrendingUp className="w-4 h-4 text-violet-500 dark:text-violet-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Most Popular
              </h3>
            </div>

            <div className="space-y-2 mb-5">
              {mostAttempted.length === 0 ? (
                <p className="text-sm text-slate-400 dark:text-white/30 text-center py-6">
                  No data yet
                </p>
              ) : (
                mostAttempted.map((quiz, index) => (
                  <div
                    key={quiz.id}
                    onClick={() => handleTakeQuiz(quiz.id)}
                    className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-white/8 transition-all cursor-pointer group"
                  >
                    <span className="shrink-0 w-7 h-7 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-lg flex items-center justify-center text-xs font-bold text-white shadow-sm">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-600 dark:text-white/60 line-clamp-2 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                        {quiz.title || "Untitled Quiz"}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <TrendingUp className="w-3 h-3 text-violet-500 dark:text-violet-400" />
                        <span className="text-[11px] text-slate-400 dark:text-white/30">
                          {quiz.attempts} attempts
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-300 dark:text-white/20 group-hover:text-violet-500 dark:group-hover:text-violet-400 transition-colors mt-0.5" />
                  </div>
                ))
              )}
            </div>

            {/* Quick stats */}
            <div className="pt-4 border-t border-slate-100 dark:border-white/6 space-y-2">
              <p className="text-[10px] font-semibold text-slate-400 dark:text-white/25 uppercase tracking-wide mb-3">
                Quick Stats
              </p>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-500 dark:text-white/35">
                  Loaded
                </span>
                <span className="text-sm font-bold text-violet-600 dark:text-violet-300">
                  {quizzes.length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-500 dark:text-white/35">
                  Total Attempts
                </span>
                <span className="text-sm font-bold text-fuchsia-600 dark:text-fuchsia-300">
                  {quizzes.reduce((s, q) => s + (q.attempts ?? 0), 0)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
