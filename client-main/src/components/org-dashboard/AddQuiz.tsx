"use client";
import React, { useState, useEffect } from "react";
import {
  ChevronLeft, Plus, Loader2, Trash2,
  CheckCircle, Globe, Building2, ChevronDown, ChevronUp,
} from "lucide-react";
import { quizService } from "../../services/quizService";
import { organizationService } from "../../services/organizationService";
import { Organization } from "../../types";

interface AddQuizFormProps {
  onBack: () => void;
  onCreated: () => void;
}

const DIFFICULTIES  = ["Easy", "Medium", "Hard"] as const;
const OPTION_LABELS = ["A", "B", "C", "D"];

interface QuizMeta {
  title: string;
  description: string;
  category: string;
  organizationId: string;
  isPublic: boolean;
}

interface PendingQuestion {
  localId: string;
  question: string;
  options: string[];
  correctAnswer: number;
  difficulty: "Easy" | "Medium" | "Hard";
}

const blankQuestion = () => ({
  question: "",
  options: ["", "", "", ""] as string[],
  correctAnswer: 0,
  difficulty: "Easy" as "Easy" | "Medium" | "Hard",
});

const diffBadge = (d: string) =>
  d === "Easy"  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/20" :
  d === "Hard"  ? "bg-red-500/15 text-red-300 border-red-500/20" :
                  "bg-amber-500/15 text-amber-300 border-amber-500/20";

const inputCls = "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500/50 text-white placeholder:text-white/30 text-sm transition-all";
const labelCls = "block text-xs font-semibold uppercase tracking-wide text-white/40 mb-2";

export default function AddQuizForm({ onBack, onCreated }: AddQuizFormProps) {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [meta, setMeta]                   = useState<QuizMeta>({
    title: "", description: "", category: "", organizationId: "", isPublic: true,
  });
  const [qForm, setQForm]                 = useState(blankQuestion());
  const [questions, setQuestions]         = useState<PendingQuestion[]>([]);
  const [expandedId, setExpandedId]       = useState<string | null>(null);
  const [submitting, setSubmitting]       = useState(false);
  const [qError, setQError]               = useState<string | null>(null);
  const [submitError, setSubmitError]     = useState<string | null>(null);
  const [savedOk, setSavedOk]             = useState(false);

  useEffect(() => {
    organizationService.getAll().then(r => { if (r.success) setOrganizations(r.data); });
  }, []);

  const setOption = (idx: number, val: string) => {
    const opts = [...qForm.options];
    opts[idx] = val;
    setQForm(f => ({ ...f, options: opts }));
  };

  const handleAddQuestion = () => {
    setQError(null);
    if (!qForm.question.trim())              { setQError("Question text is required.");        return; }
    if (qForm.options.some(o => !o.trim()))  { setQError("All 4 options must be filled in."); return; }

    setQuestions(qs => [
      ...qs,
      {
        localId:       crypto.randomUUID(),
        question:      qForm.question.trim(),
        options:       qForm.options.map(o => o.trim()),
        correctAnswer: qForm.correctAnswer,
        difficulty:    qForm.difficulty,
      },
    ]);

    setQForm(f => ({ ...blankQuestion(), difficulty: f.difficulty }));
  };

  const removeQuestion = (id: string) => {
    setQuestions(qs => qs.filter(q => q.localId !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const handleSave = async () => {
    setSubmitError(null);
    if (!meta.title.trim())                       { setSubmitError("Quiz title is required.");                        return; }
    if (questions.length === 0)                   { setSubmitError("Add at least one question first.");               return; }
    if (!meta.isPublic && !meta.organizationId)  { setSubmitError("Select an organization for private quizzes.");    return; }

    setSubmitting(true);
    try {
      await quizService.createWithQuestions({
        title:          meta.title.trim(),
        description:    meta.description.trim() || undefined,
        category:       meta.category.trim() || "General",
        organizationId: meta.organizationId || null,
        questions:      questions.map((q, i) => ({
          question:      q.question,
          options:       q.options,
          correctAnswer: q.correctAnswer,
          difficulty:    q.difficulty,
          order:         i + 1,
        })),
      });
      setSavedOk(true);
      setTimeout(onCreated, 1000);
    } catch (err: any) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 overflow-auto bg-[#0d0523] p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">

      <button
        onClick={onBack}
        className="flex items-center gap-2 text-white/40 hover:text-white mb-8 font-medium text-sm transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Quizzes
      </button>

      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">Create Quiz</h1>
        <p className="text-sm text-white/40">
          Set the quiz details, add as many questions as you need, then save.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8 items-start">

        {/* LEFT — quiz details + question builder */}
        <div className="xl:col-span-2 space-y-5">

          {/* Quiz Details */}
          <div className="bg-white/5 border border-white/8 rounded-2xl p-6 space-y-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-white/30">Quiz Details</h2>

            {/* Visibility */}
            <div>
              <label className={labelCls}>Visibility</label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setMeta(m => ({ ...m, isPublic: true }))}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all border ${
                    meta.isPublic
                      ? "bg-linear-to-r from-violet-600 to-fuchsia-600 text-white border-violet-500/50 shadow-lg shadow-violet-900/30"
                      : "bg-white/5 text-white/40 border-white/10 hover:border-white/20 hover:text-white/60"
                  }`}
                >
                  <Globe className="w-4 h-4" /> Public
                </button>
                <button
                  type="button"
                  onClick={() => setMeta(m => ({ ...m, isPublic: false }))}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all border ${
                    !meta.isPublic
                      ? "bg-white/10 text-white border-white/25 shadow-md"
                      : "bg-white/5 text-white/40 border-white/10 hover:border-white/20 hover:text-white/60"
                  }`}
                >
                  <Building2 className="w-4 h-4" /> Org Only
                </button>
              </div>
            </div>

            {/* Organization */}
            <div>
              <label className={labelCls}>
                Organization
                {!meta.isPublic
                  ? <span className="text-red-400 ml-1">*</span>
                  : <span className="text-white/25 font-normal ml-1">(optional)</span>}
              </label>
              <select
                value={meta.organizationId}
                onChange={e => setMeta(m => ({ ...m, organizationId: e.target.value }))}
                className={inputCls}
                style={{ colorScheme: "dark" }}
              >
                <option value="" className="bg-[#0d0523]">
                  {meta.isPublic ? "No organization (public only)" : "Select organization…"}
                </option>
                {organizations.map(o => (
                  <option key={o.id} value={o.id} className="bg-[#0d0523]">{o.name}</option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <label className={labelCls}>Quiz Title *</label>
              <input
                type="text" value={meta.title}
                onChange={e => setMeta(m => ({ ...m, title: e.target.value }))}
                placeholder="e.g., Cybersecurity Basics, Password Safety…"
                className={inputCls}
              />
            </div>

            {/* Description + Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Description <span className="text-white/25 font-normal">(optional)</span></label>
                <textarea
                  rows={2} value={meta.description}
                  onChange={e => setMeta(m => ({ ...m, description: e.target.value }))}
                  placeholder="Brief overview of this quiz…"
                  className={inputCls + " resize-none"}
                />
              </div>
              <div>
                <label className={labelCls}>Category</label>
                <input
                  type="text" value={meta.category}
                  onChange={e => setMeta(m => ({ ...m, category: e.target.value }))}
                  placeholder="e.g., Cybersecurity, Phishing…"
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Question Builder */}
          <div className="bg-white/5 border border-white/8 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-widest text-white/30">Add Question</h2>
              <span className="text-xs text-white/25">{questions.length} question{questions.length !== 1 ? "s" : ""} added</span>
            </div>

            {qError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                {qError}
              </div>
            )}

            {/* Question text */}
            <div>
              <label className={labelCls}>Question *</label>
              <textarea
                rows={3} value={qForm.question}
                onChange={e => setQForm(f => ({ ...f, question: e.target.value }))}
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
                    key={d} type="button"
                    onClick={() => setQForm(f => ({ ...f, difficulty: d }))}
                    className={`flex-1 py-3 rounded-xl text-xs font-semibold border transition-all ${
                      qForm.difficulty === d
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
              <label className={labelCls}>Answer Options *</label>
              <p className="text-xs text-white/25 mb-3">Click a letter bubble to mark the correct answer.</p>
              <div className="space-y-2.5">
                {qForm.options.map((opt, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all ${
                      qForm.correctAnswer === idx
                        ? "border-emerald-500/40 bg-emerald-500/8"
                        : "border-white/10 bg-white/3"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setQForm(f => ({ ...f, correctAnswer: idx }))}
                      title="Mark as correct"
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 transition-all ${
                        qForm.correctAnswer === idx
                          ? "bg-emerald-500 text-white shadow-sm"
                          : "bg-white/10 text-white/50 hover:bg-white/20"
                      }`}
                    >
                      {OPTION_LABELS[idx]}
                    </button>
                    <input
                      type="text" value={opt}
                      onChange={e => setOption(idx, e.target.value)}
                      placeholder={`Option ${OPTION_LABELS[idx]}…`}
                      className="flex-1 bg-transparent focus:outline-none text-white placeholder:text-white/25 font-medium text-sm"
                    />
                    {qForm.correctAnswer === idx && (
                      <span className="text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded-full font-semibold shrink-0">
                        Correct
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddQuestion}
              className="w-full py-3 bg-white/8 hover:bg-white/12 border border-white/10 hover:border-violet-500/30 text-white/70 hover:text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" /> Add Question to Quiz
            </button>
          </div>
        </div>

        {/* RIGHT — questions queue + save */}
        <div className="xl:col-span-1">
          <div className="bg-white/5 border border-white/8 rounded-2xl p-5 sticky top-8">

            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-bold text-white">Questions</h2>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                questions.length > 0
                  ? "bg-violet-500/15 text-violet-300 border-violet-500/20"
                  : "bg-white/5 text-white/30 border-white/8"
              }`}>
                {questions.length} question{questions.length !== 1 ? "s" : ""}
              </span>
            </div>

            {savedOk && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-2 text-emerald-400 text-sm">
                <CheckCircle className="w-4 h-4 shrink-0" /> Quiz saved!
              </div>
            )}

            {submitError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs">
                {submitError}
              </div>
            )}

            {questions.length === 0 ? (
              <div className="py-10 text-center">
                <div className="w-12 h-12 bg-white/5 border border-white/8 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Plus className="w-5 h-5 text-white/25" />
                </div>
                <p className="text-white/30 text-sm">No questions yet.</p>
                <p className="text-white/20 text-xs mt-1">Fill the form and click "Add Question".</p>
              </div>
            ) : (
              <div className="space-y-2 mb-5 max-h-120 overflow-y-auto pr-1">
                {questions.map((q, idx) => {
                  const isOpen = expandedId === q.localId;
                  return (
                    <div key={q.localId} className="rounded-xl border border-white/8 overflow-hidden">
                      <div className="flex items-center gap-2 p-3 bg-white/3">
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
                          onClick={() => setExpandedId(isOpen ? null : q.localId)}
                          className="p-1 text-white/25 hover:text-white/60 transition-colors shrink-0"
                        >
                          {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeQuestion(q.localId)}
                          className="p-1 text-white/20 hover:text-red-400 transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {isOpen && (
                        <div className="p-3 border-t border-white/6 space-y-3">
                          <p className="text-xs font-semibold text-white/70 leading-snug">{q.question}</p>
                          <div className="space-y-1.5">
                            {q.options.map((opt, i) => (
                              <div
                                key={i}
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs ${
                                  i === q.correctAnswer
                                    ? "bg-emerald-500/10 border-emerald-500/20"
                                    : "bg-white/3 border-white/6"
                                }`}
                              >
                                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                                  i === q.correctAnswer ? "bg-emerald-500 text-white" : "bg-white/10 text-white/40"
                                }`}>
                                  {OPTION_LABELS[i]}
                                </span>
                                <span className={i === q.correctAnswer ? "text-emerald-300 font-semibold" : "text-white/50"}>
                                  {opt}
                                </span>
                                {i === q.correctAnswer && (
                                  <span className="ml-auto text-emerald-400 font-bold text-[10px]">✓</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-2 pt-4 border-t border-white/6">
              <button
                type="button"
                onClick={handleSave}
                disabled={submitting || questions.length === 0}
                className="w-full py-3 bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-violet-900/40 flex items-center justify-center gap-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                  : <><CheckCircle className="w-4 h-4" /> Save Quiz ({questions.length} Q)</>}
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
