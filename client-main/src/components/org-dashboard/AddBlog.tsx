"use client";
import React, { useState, useEffect } from "react";
import {
  ChevronLeft, Plus, Loader2, Trash2,
  CheckCircle, Globe, Building2, ChevronDown, ChevronUp,
} from "lucide-react";
import { blogService } from "../../services/blogService";
import { organizationService } from "../../services/organizationService";
import { Organization } from "../../types";

interface AddBlogFormProps {
  onBack: () => void;
  onCreated: () => void;
}

const EMOJI_OPTIONS = ["📝", "🔬", "🏀", "📅", "💡", "🌍", "🎓", "🔐", "📊", "🚀"];

interface PendingBlog {
  localId:          string;
  title:            string;
  content:          string;
  excerpt:          string;
  category:         string;
  author:           string;
  image:            string;
  isPublic:         boolean;
  organizationId:   string;
  organizationName: string;
}

const blankForm = () => ({
  title:          "",
  content:        "",
  excerpt:        "",
  category:       "",
  author:         "",
  image:          "📝",
  isPublic:       true,
  organizationId: "",
});

const inputCls = "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500/50 text-white placeholder:text-white/30 text-sm transition-all";
const labelCls = "block text-xs font-semibold uppercase tracking-wide text-white/40 mb-2";

export default function AddBlogForm({ onBack, onCreated }: AddBlogFormProps) {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [form, setForm]                   = useState(blankForm());
  const [queue, setQueue]                 = useState<PendingBlog[]>([]);
  const [expandedId, setExpandedId]       = useState<string | null>(null);
  const [submitting, setSubmitting]       = useState(false);
  const [formError, setFormError]         = useState<string | null>(null);
  const [submitError, setSubmitError]     = useState<string | null>(null);
  const [savedCount, setSavedCount]       = useState(0);

  useEffect(() => {
    organizationService.getAll().then(r => { if (r.success) setOrganizations(r.data); });
  }, []);

  const handleAddToQueue = () => {
    setFormError(null);
    if (!form.title.trim())   { setFormError("Title is required.");   return; }
    if (!form.content.trim()) { setFormError("Content is required."); return; }
    if (!form.excerpt.trim()) { setFormError("Excerpt is required."); return; }
    if (!form.author.trim())  { setFormError("Author is required.");  return; }
    if (!form.isPublic && !form.organizationId) {
      setFormError("Select an organization, or mark the blog as Public.");
      return;
    }

    const orgName = organizations.find(o => o.id === form.organizationId)?.name ?? "";

    setQueue(q => [
      ...q,
      {
        localId:          crypto.randomUUID(),
        title:            form.title.trim(),
        content:          form.content.trim(),
        excerpt:          form.excerpt.trim(),
        category:         form.category.trim() || "General",
        author:           form.author.trim(),
        image:            form.image,
        isPublic:         form.isPublic,
        organizationId:   form.organizationId,
        organizationName: orgName,
      },
    ]);

    setForm(f => ({
      ...blankForm(),
      category:       f.category,
      author:         f.author,
      image:          f.image,
      isPublic:       f.isPublic,
      organizationId: f.organizationId,
    }));
  };

  const removeFromQueue = (id: string) => {
    setQueue(q => q.filter(b => b.localId !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const handleSaveAll = async () => {
    if (queue.length === 0) { setSubmitError("Add at least one blog to the queue first."); return; }
    setSubmitting(true);
    setSubmitError(null);
    let saved = 0;

    for (const blog of queue) {
      try {
        await blogService.createPublic({
          title:          blog.title,
          content:        blog.content,
          excerpt:        blog.excerpt,
          category:       blog.category,
          author:         blog.author,
          image:          blog.image,
          isPublic:       blog.isPublic,
          organizationId: blog.organizationId || null,
        });
        saved++;
      } catch (err: any) {
        setSubmitError(`Failed on "${blog.title.slice(0, 50)}…": ${err.message}`);
        setSubmitting(false);
        setSavedCount(saved);
        return;
      }
    }

    setSavedCount(saved);
    setSubmitting(false);
    setQueue([]);
    setTimeout(onCreated, 1000);
  };

  return (
    <main className="flex-1 overflow-auto bg-[#0d0523] p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
      {/* Back */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-white/40 hover:text-white mb-8 font-medium text-sm transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Blogs
      </button>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">Add Blogs</h1>
        <p className="text-sm text-white/40">
          Write each blog, add it to the queue, preview, then publish all at once.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8 items-start">

        {/* LEFT — blog builder */}
        <div className="xl:col-span-2 space-y-5">

          {formError && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
              {formError}
            </div>
          )}

          <div className="bg-white/5 border border-white/8 rounded-2xl p-6 space-y-5">

            {/* Visibility */}
            <div>
              <label className={labelCls}>Visibility</label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, isPublic: true }))}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all border ${
                    form.isPublic
                      ? "bg-linear-to-r from-violet-600 to-fuchsia-600 text-white border-violet-500/50 shadow-lg shadow-violet-900/30"
                      : "bg-white/5 text-white/40 border-white/10 hover:border-white/20 hover:text-white/60"
                  }`}
                >
                  <Globe className="w-4 h-4" /> Public
                </button>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, isPublic: false }))}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all border ${
                    !form.isPublic
                      ? "bg-white/10 text-white border-white/25 shadow-md"
                      : "bg-white/5 text-white/40 border-white/10 hover:border-white/20 hover:text-white/60"
                  }`}
                >
                  <Building2 className="w-4 h-4" /> Org Only
                </button>
              </div>
              {form.isPublic && (
                <p className="text-xs text-violet-400/80 mt-2 flex items-center gap-1.5">
                  <Globe className="w-3 h-3" /> Anyone can read this — no login needed. You can still attach it to an org.
                </p>
              )}
            </div>

            {/* Organization */}
            <div>
              <label className={labelCls}>
                Organization
                {!form.isPublic
                  ? <span className="text-red-400 ml-1">*</span>
                  : <span className="text-white/25 font-normal ml-1">(optional)</span>}
              </label>
              <select
                value={form.organizationId}
                onChange={e => setForm(f => ({ ...f, organizationId: e.target.value }))}
                className={inputCls}
                style={{ colorScheme: "dark" }}
              >
                <option value="" className="bg-[#0d0523]">
                  {form.isPublic ? "No organization (public only)" : "Select organization…"}
                </option>
                {organizations.map(o => (
                  <option key={o.id} value={o.id} className="bg-[#0d0523]">{o.name}</option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <label className={labelCls}>Title *</label>
              <input
                type="text" value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Blog post title…"
                className={inputCls}
              />
            </div>

            {/* Excerpt */}
            <div>
              <label className={labelCls}>Excerpt *</label>
              <p className="text-xs text-white/25 mb-2">Short summary shown on listing cards.</p>
              <textarea
                rows={2} value={form.excerpt}
                onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))}
                placeholder="A brief summary of the blog post…"
                className={inputCls + " resize-none"}
              />
            </div>

            {/* Full content */}
            <div>
              <label className={labelCls}>Full Content *</label>
              <textarea
                rows={8} value={form.content}
                onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                placeholder="Write the full blog post here…"
                className={inputCls + " resize-none"}
              />
            </div>

            {/* Category + Author */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Category</label>
                <input
                  type="text" value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  placeholder="e.g., Technology, Security…"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Author *</label>
                <input
                  type="text" value={form.author}
                  onChange={e => setForm(f => ({ ...f, author: e.target.value }))}
                  placeholder="Author name…"
                  className={inputCls}
                />
              </div>
            </div>

            {/* Emoji picker */}
            <div>
              <label className={labelCls}>Cover Icon</label>
              <div className="flex gap-2 flex-wrap">
                {EMOJI_OPTIONS.map(emoji => (
                  <button
                    key={emoji} type="button"
                    onClick={() => setForm(f => ({ ...f, image: emoji }))}
                    className={`w-11 h-11 text-xl rounded-xl border transition-all flex items-center justify-center ${
                      form.image === emoji
                        ? "border-violet-500 bg-violet-500/15 shadow-md scale-110"
                        : "border-white/10 bg-white/5 hover:border-white/25"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Add to queue */}
            <button
              type="button"
              onClick={handleAddToQueue}
              className="w-full py-3 bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-violet-900/40 flex items-center justify-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" /> Add to Queue
            </button>
          </div>
        </div>

        {/* RIGHT — queue panel */}
        <div className="xl:col-span-1">
          <div className="bg-white/5 border border-white/8 rounded-2xl p-5 sticky top-8">

            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-bold text-white">Publish Queue</h2>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                queue.length > 0
                  ? "bg-violet-500/15 text-violet-300 border-violet-500/20"
                  : "bg-white/5 text-white/30 border-white/8"
              }`}>
                {queue.length} blog{queue.length !== 1 ? "s" : ""}
              </span>
            </div>

            {savedCount > 0 && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-2 text-emerald-400 text-sm">
                <CheckCircle className="w-4 h-4 shrink-0" /> {savedCount} published successfully!
              </div>
            )}

            {submitError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs">
                {submitError}
              </div>
            )}

            {queue.length === 0 ? (
              <div className="py-10 text-center">
                <div className="w-12 h-12 bg-white/5 border border-white/8 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Plus className="w-5 h-5 text-white/25" />
                </div>
                <p className="text-white/30 text-sm">No blogs queued yet.</p>
                <p className="text-white/20 text-xs mt-1">Fill the form and click "Add to Queue".</p>
              </div>
            ) : (
              <div className="space-y-2 mb-5 max-h-125 overflow-y-auto pr-1">
                {queue.map((blog, idx) => {
                  const isOpen = expandedId === blog.localId;
                  return (
                    <div key={blog.localId} className="rounded-xl border border-white/8 overflow-hidden">
                      <div className="flex items-center gap-2 p-3 bg-white/3">
                        <span className="w-5 h-5 rounded-full bg-violet-500/20 text-violet-300 text-[11px] font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-base shrink-0">{blog.image}</span>
                        <p className="flex-1 text-xs font-semibold text-white/80 truncate min-w-0">
                          {blog.title}
                        </p>
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${
                          blog.isPublic
                            ? "bg-violet-500/15 text-violet-300"
                            : "bg-white/8 text-white/50"
                        }`}>
                          {blog.isPublic ? "Public" : "Org"}
                        </span>
                        <button
                          type="button"
                          onClick={() => setExpandedId(isOpen ? null : blog.localId)}
                          className="p-1 text-white/25 hover:text-white/60 transition-colors shrink-0"
                        >
                          {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromQueue(blog.localId)}
                          className="p-1 text-white/20 hover:text-red-400 transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {isOpen && (
                        <div className="p-3 border-t border-white/6 space-y-3">
                          <p className="text-xs text-white/40 italic leading-relaxed">{blog.excerpt}</p>
                          <div className="bg-white/3 rounded-lg p-3">
                            <p className="text-[10px] text-white/30 font-semibold mb-1 uppercase tracking-wide">Content preview</p>
                            <p className="text-xs text-white/55 leading-relaxed">
                              {blog.content.slice(0, 200)}{blog.content.length > 200 ? "…" : ""}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            {blog.category && (
                              <span className="text-[10px] bg-violet-500/15 text-violet-300 border border-violet-500/20 px-2 py-0.5 rounded-full font-semibold">
                                {blog.category}
                              </span>
                            )}
                            <span className="text-[10px] text-white/35">By {blog.author}</span>
                            {blog.organizationName && (
                              <span className="text-[10px] text-white/25">{blog.organizationName}</span>
                            )}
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
                onClick={handleSaveAll}
                disabled={submitting || queue.length === 0}
                className="w-full py-3 bg-linear-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-violet-900/40 flex items-center justify-center gap-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Publishing…</>
                  : <><CheckCircle className="w-4 h-4" /> Publish All ({queue.length})</>}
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
