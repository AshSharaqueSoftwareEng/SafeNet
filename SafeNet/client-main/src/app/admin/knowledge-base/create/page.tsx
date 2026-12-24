"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import AdminPageShell from "@/components/admin/AdminPageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "@/lib/api";
import { isAxiosError } from "axios";
import {
  ArrowLeft,
  BookMarked,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Send,
  Upload,
  XCircle,
} from "lucide-react";

const schema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(500, "Title must be at most 500 characters"),
  category: z
    .string()
    .min(2, "Category must be at least 2 characters")
    .max(100, "Category must be at most 100 characters"),
  tags: z.string().optional(),
  content: z.string().min(20, "Content must be at least 20 characters"),
});

type FormValues = z.infer<typeof schema>;

type BulkResult = {
  index: number;
  title: string;
  success: boolean;
  error?: string;
};

type BulkResponse = {
  succeeded: number;
  failed: number;
  results: BulkResult[];
};

const BULK_PLACEHOLDER = `[
  {
    "title": "Phishing Attack: Fake Account Security Alert",
    "content": "Phishing emails often impersonate trusted services...",
    "category": "cybersecurity",
    "tags": ["phishing", "email security"]
  },
  {
    "title": "SQL Injection Overview",
    "content": "SQL injection allows attackers to interfere with queries...",
    "category": "web security",
    "tags": ["sql", "owasp"]
  }
]`;

const CreateKnowledgeBasePage = () => {
  const [mode, setMode] = useState<"single" | "bulk">("single");

  // Single entry state
  const [successTitle, setSuccessTitle] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", category: "", tags: "", content: "" },
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    setSuccessTitle(null);
    try {
      const tags = values.tags
        ? values.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [];
      await api.post("/admin/knowledge-base", {
        title: values.title,
        content: values.content,
        category: values.category,
        tags,
      });
      setSuccessTitle(values.title);
      reset();
    } catch (err) {
      if (isAxiosError(err)) {
        const message =
          (err.response?.data as { message?: string } | undefined)?.message ??
          err.message;
        setSubmitError(message);
      } else {
        setSubmitError("Failed to create entry. Please try again.");
      }
    }
  };

  // Bulk upload state
  const [bulkJson, setBulkJson] = useState("");
  const [bulkJsonError, setBulkJsonError] = useState<string | null>(null);
  const [bulkSubmitting, setBulkSubmitting] = useState(false);
  const [bulkResponse, setBulkResponse] = useState<BulkResponse | null>(null);
  const [bulkError, setBulkError] = useState<string | null>(null);

  const handleBulkSubmit = async () => {
    setBulkJsonError(null);
    setBulkError(null);
    setBulkResponse(null);

    let parsed: unknown;
    try {
      parsed = JSON.parse(bulkJson);
    } catch {
      setBulkJsonError("Invalid JSON — please check the format.");
      return;
    }

    if (!Array.isArray(parsed) || parsed.length === 0) {
      setBulkJsonError("JSON must be a non-empty array of entry objects.");
      return;
    }

    setBulkSubmitting(true);
    try {
      const res = await api.post<{ data: BulkResponse }>("/admin/knowledge-base-bulk-upload", parsed);
      setBulkResponse(res.data.data);
    } catch (err) {
      if (isAxiosError(err)) {
        const message =
          (err.response?.data as { message?: string } | undefined)?.message ??
          err.message;
        setBulkError(message);
      } else {
        setBulkError("Bulk upload failed. Please try again.");
      }
    } finally {
      setBulkSubmitting(false);
    }
  };

  return (
    <AdminPageShell
      title="New Knowledge Base Entry"
      description="Add a cybersecurity article. An embedding will be generated automatically for AI search."
      icon={<BookMarked className="h-4 w-4" />}
      actions={
        <Button
          asChild
          variant="secondary"
          className="border-slate-700/80 bg-slate-900/70 text-slate-200 hover:bg-slate-800"
        >
          <Link href="/admin/knowledge-base">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Knowledge Base
          </Link>
        </Button>
      }
    >
      {/* Mode tabs */}
      <div className="flex gap-1 rounded-lg border border-slate-700/60 bg-slate-900/50 p-1 w-fit">
        <button
          onClick={() => setMode("single")}
          className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
            mode === "single"
              ? "bg-violet-600 text-white"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Single Entry
        </button>
        <button
          onClick={() => setMode("bulk")}
          className={`flex items-center gap-1.5 rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
            mode === "bulk"
              ? "bg-violet-600 text-white"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Upload className="h-3.5 w-3.5" />
          Bulk Upload
        </button>
      </div>

      {/* ── Single entry ── */}
      {mode === "single" && (
        <>
          {successTitle ? (
            <Card className="border-emerald-500/30 bg-emerald-500/10">
              <CardContent className="flex items-start gap-3 p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium text-emerald-200">Entry created</p>
                  <p className="text-xs text-emerald-300/80">
                    &ldquo;{successTitle}&rdquo; was saved and indexed successfully.
                  </p>
                </div>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="shrink-0 border-emerald-500/30 bg-emerald-500/10 text-emerald-100 hover:bg-emerald-500/20"
                >
                  <Link href="/admin/knowledge-base">View all entries</Link>
                </Button>
              </CardContent>
            </Card>
          ) : null}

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
                <div className="space-y-1.5">
                  <Label htmlFor="title" className="text-sm font-medium text-slate-200">
                    Title <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="title"
                    {...register("title")}
                    placeholder="e.g. Understanding SQL Injection Attacks"
                    disabled={isSubmitting}
                    className="border-slate-700/80 bg-slate-800/60 text-slate-100 placeholder:text-slate-500 focus-visible:ring-violet-500/50"
                  />
                  {errors.title ? (
                    <p className="text-xs text-red-400">{errors.title.message}</p>
                  ) : null}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="category" className="text-sm font-medium text-slate-200">
                      Category <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="category"
                      {...register("category")}
                      placeholder="e.g. Phishing, Malware, Network"
                      disabled={isSubmitting}
                      className="border-slate-700/80 bg-slate-800/60 text-slate-100 placeholder:text-slate-500 focus-visible:ring-violet-500/50"
                    />
                    {errors.category ? (
                      <p className="text-xs text-red-400">{errors.category.message}</p>
                    ) : null}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tags" className="text-sm font-medium text-slate-200">
                      Tags
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        comma-separated
                      </span>
                    </Label>
                    <Input
                      id="tags"
                      {...register("tags")}
                      placeholder="owasp, sql-injection, web-security"
                      disabled={isSubmitting}
                      className="border-slate-700/80 bg-slate-800/60 text-slate-100 placeholder:text-slate-500 focus-visible:ring-violet-500/50"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="content" className="text-sm font-medium text-slate-200">
                    Content <span className="text-red-400">*</span>
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      Full article body — used for AI answers
                    </span>
                  </Label>
                  <textarea
                    id="content"
                    {...register("content")}
                    placeholder="Write the full knowledge base article here…"
                    disabled={isSubmitting}
                    rows={16}
                    className="w-full resize-y rounded-md border border-slate-700/80 bg-slate-800/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  {errors.content ? (
                    <p className="text-xs text-red-400">{errors.content.message}</p>
                  ) : null}
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-slate-700/60 pt-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      reset();
                      setSubmitError(null);
                      setSuccessTitle(null);
                    }}
                    disabled={isSubmitting || !isDirty}
                    className="text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                  >
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Reset
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="mr-2 h-4 w-4" />
                    )}
                    {isSubmitting ? "Saving & indexing…" : "Save Entry"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </>
      )}

      {/* ── Bulk upload ── */}
      {mode === "bulk" && (
        <>
          {bulkResponse ? (
            <Card
              className={
                bulkResponse.failed === 0
                  ? "border-emerald-500/30 bg-emerald-500/10"
                  : bulkResponse.succeeded === 0
                  ? "border-red-500/30 bg-red-500/10"
                  : "border-amber-500/30 bg-amber-500/10"
              }
            >
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                  {bulkResponse.failed === 0 ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <XCircle className="h-5 w-5 text-amber-400" />
                  )}
                  <p className="text-sm font-medium text-slate-100">
                    {bulkResponse.succeeded} saved &nbsp;·&nbsp; {bulkResponse.failed} failed
                  </p>
                </div>
                {bulkResponse.failed > 0 && (
                  <ul className="space-y-1 text-xs text-red-300/90">
                    {bulkResponse.results
                      .filter((r) => !r.success)
                      .map((r) => (
                        <li key={r.index}>
                          <span className="font-medium">#{r.index + 1}</span>{" "}
                          {r.title ? `"${r.title}"` : "(no title)"} — {r.error}
                        </li>
                      ))}
                  </ul>
                )}
                {bulkResponse.succeeded > 0 && (
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="border-emerald-500/30 bg-emerald-500/10 text-emerald-100 hover:bg-emerald-500/20"
                  >
                    <Link href="/admin/knowledge-base">View all entries</Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : null}

          {bulkError ? (
            <Card className="border-red-500/30 bg-red-500/10">
              <CardContent className="p-4">
                <p className="text-sm font-medium text-red-300">{bulkError}</p>
              </CardContent>
            </Card>
          ) : null}

          <Card className="border-slate-700/70 bg-slate-900/50">
            <CardContent className="p-5 space-y-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-200">
                  JSON Array
                  <span className="ml-2 text-xs font-normal text-slate-400">
                    max 200 entries per request
                  </span>
                </Label>
                <p className="text-xs text-slate-400">
                  Paste an array of objects. Each object must have{" "}
                  <code className="rounded bg-slate-800 px-1 py-0.5 text-slate-300">title</code>,{" "}
                  <code className="rounded bg-slate-800 px-1 py-0.5 text-slate-300">content</code>, and{" "}
                  <code className="rounded bg-slate-800 px-1 py-0.5 text-slate-300">category</code>.{" "}
                  <code className="rounded bg-slate-800 px-1 py-0.5 text-slate-300">tags</code> (string array) is optional.
                </p>
                <textarea
                  value={bulkJson}
                  onChange={(e) => {
                    setBulkJson(e.target.value);
                    setBulkJsonError(null);
                  }}
                  placeholder={BULK_PLACEHOLDER}
                  disabled={bulkSubmitting}
                  rows={20}
                  className="w-full resize-y rounded-md border border-slate-700/80 bg-slate-800/60 px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50 disabled:cursor-not-allowed disabled:opacity-50"
                />
                {bulkJsonError ? (
                  <p className="text-xs text-red-400">{bulkJsonError}</p>
                ) : null}
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-700/60 pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setBulkJson("");
                    setBulkJsonError(null);
                    setBulkError(null);
                    setBulkResponse(null);
                  }}
                  disabled={bulkSubmitting || !bulkJson}
                  className="text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Clear
                </Button>
                <Button
                  onClick={() => void handleBulkSubmit()}
                  disabled={bulkSubmitting || !bulkJson.trim()}
                  className="bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-60"
                >
                  {bulkSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="mr-2 h-4 w-4" />
                  )}
                  {bulkSubmitting ? "Uploading & indexing…" : "Upload All"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </AdminPageShell>
  );
};

export default CreateKnowledgeBasePage;
