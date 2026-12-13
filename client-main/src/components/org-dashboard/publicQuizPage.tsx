"use client";
import React, { useState, useEffect } from "react";
import { ChevronLeft, Loader2, Trophy, RotateCcw, CheckCircle2 } from "lucide-react";
import { quizService } from "../../services/quizService";
import { Quiz, QuizQuestion } from "../../types";

interface PublicQuizPageProps {
  quizId: string;
  onBack: () => void;
}

type Stage = "loading" | "quiz" | "result";

const diffBadge = (d: string) =>
  d === "Easy" ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20" :
  d === "Hard" ? "bg-red-500/15 text-red-300 border border-red-500/20" :
                 "bg-amber-500/15 text-amber-300 border border-amber-500/20";

const OPTION_LABELS = ["A", "B", "C", "D"];

export default function PublicQuizPage({ quizId, onBack }: PublicQuizPageProps) {
  const [quiz, setQuiz]             = useState<Quiz | null>(null);
  const [stage, setStage]           = useState<Stage>("loading");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected]     = useState<number | null>(null);
  const [answered, setAnswered]     = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [error, setError]           = useState<string | null>(null);

  useEffect(() => {
    quizService.getById(quizId)
      .then(res => {
        if (res.success) { setQuiz(res.data); setStage("quiz"); }
        else setError("Quiz not found.");
      })
      .catch(err => { setError(err.message); setStage("quiz"); });
  }, [quizId]);

  const questions: QuizQuestion[] = quiz?.questions ?? [];
  const total = questions.length;
  const currentQuestion = questions[currentIdx];

  const handleSelect = (idx: number) => {
    if (answered) return;
    const isCorrect = idx === currentQuestion.correctAnswer;
    setSelected(idx);
    setAnswered(true);
    if (isCorrect) setCorrectCount(c => c + 1);

    setTimeout(() => {
      if (currentIdx + 1 < total) {
        setCurrentIdx(i => i + 1);
        setSelected(null);
        setAnswered(false);
      } else {
        setStage("result");
      }
    }, 1500);
  };

  const handleRetry = () => {
    setCurrentIdx(0);
    setSelected(null);
    setAnswered(false);
    setCorrectCount(0);
    setStage("quiz");
  };

  // Loading
  if (stage === "loading") {
    return (
      <div className="flex-1 flex items-center justify-center py-20 bg-[#0d0523]">
        <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
        <span className="ml-3 text-white/50 text-sm">Loading quiz…</span>
      </div>
    );
  }

  // Error / no quiz
  if (error || !quiz) {
    return (
      <div className="flex-1 bg-[#0d0523] p-8">
        <button onClick={onBack} className="flex items-center gap-2 text-white/40 hover:text-white mb-6 font-medium text-sm transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm">
          {error ?? "Quiz not found."}
        </div>
      </div>
    );
  }

  // No questions in this quiz
  if (stage === "quiz" && total === 0) {
    return (
      <div className="flex-1 bg-[#0d0523] p-8">
        <button onClick={onBack} className="flex items-center gap-2 text-white/40 hover:text-white mb-6 font-medium text-sm transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <div className="bg-white/5 border border-white/8 rounded-2xl p-8 text-center max-w-lg mx-auto">
          <div className="text-4xl mb-4">🧠</div>
          <h2 className="text-lg font-bold text-white mb-2">No questions yet</h2>
          <p className="text-white/40 text-sm">This quiz has no questions added to it.</p>
        </div>
      </div>
    );
  }

  // Result screen
  if (stage === "result") {
    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const passed = pct >= 60;

    return (
      <main className="flex-1 overflow-auto bg-[#0d0523] p-4 sm:p-6 lg:p-8">
        <button onClick={onBack} className="flex items-center gap-2 text-white/40 hover:text-white mb-6 font-medium text-sm transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>

        <div className="max-w-lg mx-auto">
          <div className="bg-white/5 border border-white/8 rounded-2xl p-8 text-center mb-5">
            <div className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center text-4xl ${
              passed ? "bg-emerald-500/15 border border-emerald-500/20" : "bg-amber-500/15 border border-amber-500/20"
            }`}>
              {passed ? "🎉" : "💪"}
            </div>

            <h2 className={`text-2xl font-bold mb-1 ${passed ? "text-emerald-300" : "text-amber-300"}`}>
              {passed ? "Well done!" : "Keep practicing!"}
            </h2>
            <p className="text-white/40 text-sm mb-6">
              You scored <span className="text-white font-semibold">{correctCount}</span> out of <span className="text-white font-semibold">{total}</span>
            </p>

            {/* Score ring */}
            <div className="inline-flex flex-col items-center justify-center w-28 h-28 rounded-full border-4 border-white/8 mb-6 relative">
              <span className={`text-3xl font-bold ${passed ? "text-emerald-300" : "text-amber-300"}`}>{pct}%</span>
              <span className="text-[11px] text-white/30 mt-0.5">Score</span>
            </div>

            <div className="bg-white/3 border border-white/6 rounded-xl p-4 text-left mb-6">
              <p className="text-[11px] text-white/30 font-semibold uppercase tracking-wide mb-1">Quiz</p>
              <p className="text-white/70 font-semibold text-sm">{quiz.title}</p>
              {quiz.description && <p className="text-white/35 text-xs mt-1">{quiz.description}</p>}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleRetry}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 rounded-xl font-semibold transition-all text-sm"
              >
                <RotateCcw className="w-4 h-4" /> Try Again
              </button>
              <button
                onClick={onBack}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-violet-900/40 text-sm"
              >
                <Trophy className="w-4 h-4" /> More Quizzes
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Quiz question screen
  const progressPct = ((currentIdx) / total) * 100;

  return (
    <main className="flex-1 overflow-auto bg-[#0d0523] p-4 sm:p-6 lg:p-8">
      <button onClick={onBack} className="flex items-center gap-2 text-white/40 hover:text-white mb-6 font-medium text-sm transition-colors">
        <ChevronLeft className="w-4 h-4" /> Back to Quizzes
      </button>

      <div className="max-w-2xl mx-auto">
        {/* Quiz header */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-base font-bold text-white truncate flex-1 mr-4">{quiz.title}</h1>
            <span className="text-sm font-semibold text-white/50 shrink-0">
              {currentIdx + 1} / {total}
            </span>
          </div>
          {/* Progress bar */}
          <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
            <div
              className="h-full bg-linear-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Question card */}
        <div className="bg-linear-to-br from-[#1a093b] via-violet-900/50 to-[#0d0a1f] border border-white/8 rounded-2xl p-6 mb-5">
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${diffBadge(currentQuestion.difficulty)}`}>
              {currentQuestion.difficulty}
            </span>
            <span className="text-white/40 text-xs font-medium">{quiz.category}</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">{currentQuestion.question}</h2>
        </div>

        {/* Options */}
        <div className="space-y-3">
          {currentQuestion.options.map((option, idx) => {
            let cls = "border-white/10 bg-white/5 hover:border-violet-500/40 hover:bg-violet-500/8 cursor-pointer";
            if (answered) {
              if (idx === currentQuestion.correctAnswer)     cls = "border-emerald-500/40 bg-emerald-500/10 cursor-default";
              else if (idx === selected)                     cls = "border-red-500/40 bg-red-500/10 cursor-default";
              else                                           cls = "border-white/6 bg-white/3 opacity-50 cursor-default";
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => handleSelect(idx)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${cls}`}
              >
                <span className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition-all ${
                  answered && idx === currentQuestion.correctAnswer ? "bg-emerald-500 text-white"
                  : answered && idx === selected                    ? "bg-red-500 text-white"
                  : "bg-white/10 text-white/50"
                }`}>
                  {OPTION_LABELS[idx]}
                </span>
                <span className={`font-medium text-sm sm:text-base flex-1 ${
                  answered && idx === currentQuestion.correctAnswer ? "text-emerald-300 font-semibold"
                  : answered && idx === selected                    ? "text-red-300"
                  : "text-white/70"
                }`}>
                  {option}
                </span>
                {answered && idx === currentQuestion.correctAnswer && (
                  <CheckCircle2 className="ml-auto w-4 h-4 text-emerald-400 shrink-0" />
                )}
                {answered && idx === selected && idx !== currentQuestion.correctAnswer && (
                  <span className="ml-auto text-red-400 font-bold text-sm shrink-0">✗</span>
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <p className="text-center text-white/30 text-sm mt-6 animate-pulse">
            {currentIdx + 1 < total ? "Next question loading…" : "Showing results…"}
          </p>
        )}
      </div>
    </main>
  );
}
