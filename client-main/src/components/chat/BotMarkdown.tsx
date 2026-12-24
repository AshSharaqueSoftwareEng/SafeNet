"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState } from "react";
import Link from "next/link";
import { Copy, Check } from "lucide-react";

const INTERNAL_ROUTE = /^\/(blog|quiz|admin|dashboard)(\/|$)/;

// Returns the in-app path if href points at our own app, otherwise null.
// Relative paths are trusted; absolute URLs only count when same-origin — a
// foreign URL that merely shares a /blog-style path must NOT be hijacked into
// a broken SPA route.
function internalRoute(href?: string): string | null {
  if (!href) return null;
  if (href.startsWith("/")) return INTERNAL_ROUTE.test(href) ? href : null;
  if (typeof window === "undefined") return null;
  try {
    const url = new URL(href);
    if (url.origin !== window.location.origin) return null;
    const path = url.pathname + url.search + url.hash;
    return INTERNAL_ROUTE.test(path) ? path : null;
  } catch {
    return null;
  }
}

function CodeBlock({ className, children }: { className?: string; children: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  const code = String(children).replace(/\n$/, "");

  const copy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="group relative my-2">
      <pre className="overflow-x-auto rounded-lg bg-[#0d1020] px-4 py-3 text-xs text-slate-100 border border-violet-900/30">
        <code className={className}>{children}</code>
      </pre>
      <button
        onClick={copy}
        aria-label="Copy code"
        className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded border border-violet-900/40 bg-[#11152a] text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 hover:text-violet-300"
      >
        {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
      </button>
    </div>
  );
}

function BotMarkdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: (props) => <p className="mb-2 last:mb-0 leading-relaxed" {...props} />,
        h1: (props) => <h1 className="text-base font-bold mb-2 mt-3 first:mt-0 text-slate-100" {...props} />,
        h2: (props) => <h2 className="text-sm font-semibold mb-1.5 mt-2.5 first:mt-0 text-slate-100" {...props} />,
        h3: (props) => <h3 className="text-sm font-semibold mb-1 mt-2 first:mt-0 text-slate-200" {...props} />,
        code: ({ className, children, ...props }) => {
          const isBlock = className?.includes("language-");
          if (isBlock) {
            return <CodeBlock className={className}>{children}</CodeBlock>;
          }
          return (
            <code
              className="rounded bg-violet-900/40 px-1 py-0.5 text-[0.8em] font-mono text-emerald-300"
              {...props}
            >
              {children}
            </code>
          );
        },
        ul: (props) => <ul className="mb-2 ml-4 list-disc space-y-0.5" {...props} />,
        ol: (props) => <ol className="mb-2 ml-4 list-decimal space-y-0.5" {...props} />,
        li: (props) => <li className="leading-relaxed" {...props} />,
        blockquote: (props) => (
          <blockquote
            className="my-2 border-l-2 border-violet-500/50 pl-3 text-slate-300 italic"
            {...props}
          />
        ),
        hr: () => <hr className="my-3 border-violet-900/40" />,
        a: ({ href, children }) => {
          // Known app routes → SPA navigation (no page reload). External links,
          // including any that merely share a /blog-style path, open in a new tab.
          const internal = internalRoute(href);
          if (internal) {
            return (
              <Link
                href={internal}
                className="font-medium text-emerald-400 underline underline-offset-2 hover:text-emerald-300 transition-colors"
              >
                {children}
              </Link>
            );
          }

          return (
            <a
              href={href}
              className="text-emerald-400 underline underline-offset-2 hover:text-emerald-300"
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          );
        },
        table: (props) => (
          <div className="my-2 overflow-x-auto">
            <table className="min-w-full text-xs border-collapse border border-violet-900/40" {...props} />
          </div>
        ),
        thead: (props) => <thead className="bg-violet-900/20" {...props} />,
        th: (props) => (
          <th className="border border-violet-900/40 px-3 py-1.5 text-left font-semibold text-slate-200" {...props} />
        ),
        td: (props) => <td className="border border-violet-900/40 px-3 py-1.5 text-slate-300" {...props} />,
        strong: (props) => <strong className="font-semibold text-slate-100" {...props} />,
        em: (props) => <em className="italic text-slate-300" {...props} />,
      }}
    >
      {children}
    </ReactMarkdown>
  );
}

export default BotMarkdown;
