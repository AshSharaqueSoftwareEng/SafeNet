"use client";
import React, { useState, useEffect } from "react";
import {
  ChevronLeft, Plus, Loader2, Trash2, Trash, Check,
  ChevronDown, ChevronUp, Save, X,
} from "lucide-react";
import { quizService } from "../../services/quizService";
import { organizationService } from "../../services/organizationService";
import { Organization } from "../../types";

interface AddQuizFormProps {
  onBack: () => void;
  onCreated: () => void;
}

interface QuestionForm {
  question: string;
  options: string[];
  correctAnswer: number;
  difficulty: "Easy" | "Medium" | "Hard";
}

const DIFFICULTIES = ["Easy", "Medium", "Hard"] as const;
const OPTION_LABELS = ["A", "B", "C", "D"];

const diffBadge = (d: string) =>
  d === "Easy" ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/20" :
  d === "Hard" ? "bg-red-500/15 text-red-300 border-red-500/20" :
  "bg-amber-500/15 text-amber-300 border-amber-500/20";

const inputCls = "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500/50 text-white placeholder:text-white/30 text-sm transition-all";
const labelCls = "block text-xs font-semibold uppercase tracking-wide text-white/40 mb-2";

const blankQuestion = (): QuestionForm => ({
  question: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
  difficulty: "Easy",
});

export default function AddQuizForm({ onBack, onCreated }: AddQuizFormProps) {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  
  // Quiz info
  const [quizTitle, setQuizTitle] = useState("");
  const [quizDescription, setQuizDescription] = useState("");
  const [quizCategory, setQuizCategory] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  
  // Questions in this quiz
  const [questions, setQuestions] = useState<QuestionForm[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<QuestionForm>(blankQuestion());
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  
  // UI states
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    organizationService.getAll().then(r => {
      if (r.success) setOrganizations(r.data);
    });
  }, []);

  const setOption = (idx: number, val: string) => {
    const opts = [...currentQuestion.options];
    opts[idx] = val;
    setCurrentQuestion(q => ({ ...q, options: opts }));
  };

  const handleAddQuestion = () => {
    setFormError(null);
    if (!currentQuestion.question.trim()) {
      setFormError("Question text is required.");
      return;
    }
    if (currentQuestion.options.some(o => !o.trim())) {
      setFormError("All 4 options must be filled in.");
      return;
    }

    setQuestions(q => [...q, { ...currentQuestion }]);
    setCurrentQuestion(blankQuestion());
    setExpandedIdx(null);
  };

  const removeQuestion = (idx: number) => {
    setQuestions(q => q.filter((_, i) => i !== idx));
    if (expandedIdx === idx) setExpandedIdx(null);
  };

  const handleSaveQuiz = async () => {
    setFormError(null);
    setSubmitError(null);

    if (!quizTitle.trim()) {
      setFormError("Quiz title is required.");
      return;
    }
    if (!quizCategory.trim()) {
      setFormError("Quiz category is required.");
      return;
    }
    if (!organizationId) {
      setFormError("Please select an organization.");
      return;
    }
    if (questions.length === 0) {
      setFormError("Add at least one question to the quiz.");
      return;
    }

    setSubmitting(true);
    try {
      await quizService.createWithQuestions({
        title: quizTitle.trim(),
        description: quizDescription.trim(),
        category: quizCategory.trim(),
        organizationId,
        questions: questions.map((q, idx) => ({
          question: q.question.trim(),
          options: q.options.map(o => o.trim()),
          correctAnswer: q.correctAnswer,
          difficulty: q.difficulty,
          order: idx,
        })),
      });

      setSubmitting(false);
      setTimeout(onCreated, 500);
    } catch (err: any) {
      setSubmitError(err.message || "Failed to save quiz.");
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 overflow-auto bg-[#0d0523] p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
      {/* Back */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-white/40 hover:text-white mb-8 font-medium text-sm transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Quizzes
      </button>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">
          Create New Quiz
        </h1>
        <p className="text-sm text-white/40">
          Add quiz details and multiple questions to create a complete quiz.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8 items-start">
        {/* LEFT — quiz info + question builder */}
        <div className="xl:col-span-2 space-y-6">
          {/* Global errors */}
          {formError && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
              {formError}
            </div>
          )}
          {submitError && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
              {submitError}
            </div>
          )}

          {/* Quiz Info */}
          <div className="bg-white/5 border border-white/8 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-bold text-white mb-5">Quiz Details</h2>

            {/* Title */}
            <div>
              <label className={labelCls}>Quiz Title *</label>
              <input
                type="text"
                value={quizTitle}
                onChange={e => setQuizTitle(e.target.value)}
                placeholder="e.g., Cybersecurity Basics, Password Security…"
                className={inputCls}
              />
            </div>

            {/* Description */}
            <div>
              <label className={labelCls}>Description</label>
              <textarea
                rows={3}
                value={quizDescription}
                onChange={e => setQuizDescription(e.target.value)}
                placeholder="Optional description for this quiz…"
                className={inputCls + " resize-none"}
              />
            </div>

            {/* Category + Organization */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Category *</label>
                <input
                  type="text"
                  value={quizCategory}
                  onChange={e => setQuizCategory(e.target.value)}
                  placeholder="e.g., Cybersecurity, Phishing…"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Organization *</label>
                <select
                  value={organizationId}
                  onChange={e => setOrganizationId(e.target.value)}
                  className={inputCls}
                  style={{ colorScheme: "dark" }}
                >
                  <option value="">Select organization…</option>
                  {organizations.map(o => (
                    <option key={o.id} value={o.id} className="bg-[#0d0523]">
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Add Question Section */}
          <div className="bg-white/5 border border-white/8 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-bold text-white">Add Questions</h2>

            {/* Question */}
            <div>
              <label className={labelCls}>Question *</label>
              <textarea
                rows={2}
                value={currentQuestion.question}
                onChange={e => setCurrentQuestion(q => ({ ...q, question: e.target.value }))}
                placeholder="Enter the question…"
                className={inputCls + " resize-none"}
              />
            </div>

            {/* Difficulty */}
            <div>
              <label className={labelCls}>Difficulty</label>
              <div className="flex gap-2">
                {DIFFICULTIES.map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCurrentQuestion(q => ({ ...q, difficulty: d }))}
                    className={`flex-1 py-3 rounded-xl text-xs font-semibold border transition-all ${
                      currentQuestion.difficulty === d
                        ? diffBadge(d) + " border shadow-sm"
                        : "bg-white/5 text-white/40 border-white/10 hover:border-white/20"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Options */}
            <div>
              <label className={labelCls}>Answer Options * (Click letter to mark correct)</label>
              <div className="space-y-2.5">
                {currentQuestion.options.map((opt, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all ${
                      currentQuestion.correctAnswer === idx
                        ? "border-emerald-500/40 bg-emerald-500/8"
                        : "border-white/10 bg-white/3"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setCurrentQuestion(q => ({ ...q, correctAnswer: idx }))}
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 transition-all ${
                        currentQuestion.correctAnswer === idx
                          ? "bg-emerald-500 text-white shadow-sm"
                          : "bg-white/10 text-white/50 hover:bg-white/20"
                      }`}
                    >
                      {OPTION_LABELS[idx]}
                    </button>
                    <input
                      type="text"
                      value={opt}
                      onChange={e => setOption(idx, e.target.value)}
                      placeholder={`Option ${OPTION_LABELS[idx]}…`}
                      className="flex-1 bg-transparent focus:outline-none text-white placeholder:text-white/25 font-medium text-sm"
                    />
                    {currentQuestion.correctAnswer === idx && (
                      <span className="text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded-full font-semibold shrink-0">
                        ✓
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Add button */}
            <button
              type="button"
              onClick={handleAddQuestion}
              className="w-full py-3 bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-violet-900/40 flex items-center justify-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" /> Add Question ({questions.length + 1})
            </button>
          </div>
        </div>

        {/* RIGHT — questions list + save */}
        <div className="xl:col-span-1">
          <div className="bg-white/5 border border-white/8 rounded-2xl p-5 sticky top-8">
            <h2 className="text-sm font-bold text-white mb-4">Quiz Questions</h2>

            <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border mb-4 ${
              questions.length > 0
                ? "bg-violet-500/15 text-violet-300 border-violet-500/20"
                : "bg-white/5 text-white/30 border-white/8"
            }`}>
              {questions.length} question{questions.length !== 1 ? "s" : ""}
            </span>

            {questions.length === 0 ? (
              <div className="py-10 text-center">
                <div className="w-12 h-12 bg-white/5 border border-white/8 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Plus className="w-5 h-5 text-white/25" />
                </div>
                <p className="text-white/30 text-sm">No questions added yet.</p>
              </div>
            ) : (
              <div className="space-y-2 mb-5 max-h-96 overflow-y-auto">
                {questions.map((q, idx) => (
                  <div key={idx} className="rounded-xl border border-white/8 overflow-hidden bg-white/3">
                    <div className="flex items-center gap-2 p-3">
                      <span className="w-5 h-5 rounded-full bg-violet-500/20 text-violet-300 text-[11px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <p className="flex-1 text-xs font-semibold text-white/80 truncate min-w-0">
                        {q.question}
                      </p>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border shrink-0 ${diffBadge(q.difficulty)}`}>
                        {q.difficulty}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeQuestion(idx)}
                        className="p-1 text-white/20 hover:text-red-400 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2 pt-4 border-t border-white/6">
              <button
                type="button"
                onClick={handleSaveQuiz}
                disabled={submitting || !quizTitle.trim() || questions.length === 0}
                className="w-full py-3 bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-violet-900/40 flex items-center justify-center gap-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                ) : (
                  <><Save className="w-4 h-4" /> Save Quiz</>
                )}
              </button>
              <button
                type="button"
                onClick={onBack}
                className="w-full py-2.5 bg-white/5 border border-white/8 text-white/50 hover:text-white hover:bg-white/10 rounded-xl font-semibold transition-all text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
