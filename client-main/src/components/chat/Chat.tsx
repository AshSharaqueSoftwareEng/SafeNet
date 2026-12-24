"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  Bot,
  ChevronDown,
  WifiOff,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import BotMarkdown from "./BotMarkdown";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:8080";

const SUGGESTED_PROMPTS = [
  "What is SafeNet?",
  "How do I get started?",
  "I'm exploring for my organization",
  "What is phishing?",
];

type Message = { role: "user" | "bot"; text: string; timestamp: number; isError?: boolean };
type HistoryPayload = { messages: Message[] };
type ChatEndStatus = "success" | "timeout" | "error" | "throttled";

type MaybeUser = { id?: string | number; user?: { id?: string | number } };

function safeJsonParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function base64UrlDecode(input: string): string {
  const pad = "=".repeat((4 - (input.length % 4)) % 4);
  const normalized = (input + pad).replace(/-/g, "+").replace(/_/g, "/");
  return atob(normalized);
}

function tryGetUserIdFromJwt(token: string | null): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length < 2) return null;
  try {
    const payload = safeJsonParse<Record<string, unknown>>(
      base64UrlDecode(parts[1]),
    );
    const candidate =
      payload?.sub ?? payload?.userId ?? payload?.user_id ?? payload?.id;
    return candidate != null ? String(candidate) : null;
  } catch {
    return null;
  }
}

function getOrCreateAnonSessionId(): string {
  const key = "chat_anon_session_id";
  const existing =
    typeof window !== "undefined" ? localStorage.getItem(key) : null;
  if (existing) return existing;
  const created =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const id = `anon:${created}`;
  try {
    localStorage.setItem(key, id);
  } catch {
    // ignore storage issues (private mode, quota, etc.)
  }
  return id;
}

function resolveSessionId(): string {
  if (typeof window === "undefined") return "anon:ssr";

  const userCandidates = [
    safeJsonParse<MaybeUser>(localStorage.getItem("user")),
    safeJsonParse<MaybeUser>(localStorage.getItem("authUser")),
    safeJsonParse<MaybeUser>(localStorage.getItem("currentUser")),
    safeJsonParse<MaybeUser>(localStorage.getItem("auth")),
  ].filter(Boolean) as MaybeUser[];

  for (const u of userCandidates) {
    const id = u.id ?? u.user?.id;
    if (id != null && String(id).trim()) return `user:${String(id)}`;
  }

  const tokenKeys = ["token", "accessToken", "access_token", "jwt"];
  for (const k of tokenKeys) {
    const token = localStorage.getItem(k);
    const id = tryGetUserIdFromJwt(token);
    if (id && id.trim()) return `user:${id}`;
  }

  return getOrCreateAnonSessionId();
}

// ---------------------------------------------------------------------------
// Main ChatUI component
// ---------------------------------------------------------------------------
export default function ChatUI() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [hoveredTimestamp, setHoveredTimestamp] = useState<number | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const warningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const currentBotMessage = useRef("");
  const sessionIdRef = useRef<string | null>(null);
  if (sessionIdRef.current === null) sessionIdRef.current = resolveSessionId();
  const tokenRef = useRef<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const isOpenRef = useRef(isOpen);
  const messagesRef = useRef<Message[]>([]);
  const userScrolledUp = useRef(false);
  const streamEndedRef = useRef(false);
  const historyRequestedRef = useRef(false);
  const respondingRef = useRef(false);

  const showWarning = useCallback((msg: string, durationMs = 4000) => {
    setWarning(msg);
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    warningTimerRef.current = setTimeout(() => setWarning(null), durationMs);
  }, []);

  const requestHistory = useCallback(() => {
    const socket = socketRef.current;
    if (!socket?.connected) return;
    setIsLoadingHistory(true);
    socket.emit("chatHistory", { session_id: sessionIdRef.current, limit: 20 });
    historyRequestedRef.current = true;
  }, []);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  // Pull the current auth token from our own (frontend-domain) cookie. Run this
  // not just on mount but whenever the chat is opened — the widget is mounted
  // before the user logs in, so without a re-fetch a freshly logged-in user
  // wouldn't be recognized until a full page reload.
  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/token");
      const data = await res.json();
      const token: string | null = data?.token ?? null;
      tokenRef.current = token;

      // If we started anonymous but are now logged in, upgrade the session id so
      // the conversation thread is tied to the user. Only do this before any
      // messages exist, to avoid splitting an active conversation mid-thread.
      if (token && messagesRef.current.length === 0) {
        const userId = tryGetUserIdFromJwt(token);
        if (userId) sessionIdRef.current = `user:${userId}`;
      }
    } catch {
      // Network hiccup — keep whatever token we already had.
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const scrollToBottom = useCallback((force = false) => {
    if (!force && userScrolledUp.current) return;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    userScrolledUp.current = distanceFromBottom > 80;
    setShowScrollBtn(distanceFromBottom > 80);
  }, []);

  const resizeTextarea = useCallback((el: HTMLTextAreaElement | null) => {
    if (!el) return;
    const maxHeight = 140;
    const minHeight = 40;
    el.style.height = "0px";
    const nextHeight = Math.min(
      Math.max(el.scrollHeight, minHeight),
      maxHeight,
    );
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  }, []);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
    socketRef.current = socket;

    const resetStreamingState = () => {
      streamEndedRef.current = true;
      setIsStreaming(false);
      setIsWaiting(false);
      currentBotMessage.current = "";
      setStatus("");
    };

    socket.on("connect", () => {
      setIsConnected(true);
      streamEndedRef.current = false;
      if (
        isOpenRef.current &&
        messagesRef.current.length === 0 &&
        !historyRequestedRef.current
      ) {
        requestHistory();
      }
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
      setIsLoadingHistory(false);
      resetStreamingState();
    });

    socket.on("connect_error", () => {
      setIsConnected(false);
      setIsLoadingHistory(false);
      resetStreamingState();
    });

    socket.on("agentState", (data) => setStatus(data.status));

    socket.on("chatStream", (data: { chunk: string }) => {
      if (streamEndedRef.current) return;
      setIsStreaming(true);
      setIsWaiting(false);
      currentBotMessage.current += data.chunk;
      const text = currentBotMessage.current;

      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "bot") {
          const updated = [...prev];
          updated[updated.length - 1] = { ...last, text };
          return updated;
        }
        return [...prev, { role: "bot", text, timestamp: Date.now() }];
      });

      if (!isOpenRef.current) setHasUnread(true);
    });

    socket.on("chatEnd", (data: { status: ChatEndStatus }) => {
      streamEndedRef.current = true;
      setStatus("");
      setIsStreaming(false);
      setIsWaiting(false);
      currentBotMessage.current = "";

      if (data?.status === "throttled") {
        // Remove the optimistically-added user message — it was never processed.
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          return last?.role === "user" ? prev.slice(0, -1) : prev;
        });
      } else if (data?.status === "error" || data?.status === "timeout") {
        // Mark the bot's error/timeout reply visually distinct.
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "bot") {
            const updated = [...prev];
            updated[updated.length - 1] = { ...last, isError: true };
            return updated;
          }
          return prev;
        });
      }
    });

    socket.on("chatWarning", (data: { type: string; message: string }) => {
      setIsWaiting(false);
      showWarning(data.message ?? "Something went wrong.");
    });

    socket.on("chatClearResult", (data: { ok: boolean }) => {
      if (!data?.ok) {
        showWarning("Failed to clear conversation. Please try again.");
      }
    });

    socket.on("chatHistoryResult", (data: HistoryPayload) => {
      const incoming = Array.isArray(data?.messages) ? data.messages : [];
      setIsLoadingHistory(false);
      setMessages((prev) => (prev.length === 0 ? incoming : prev));
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [requestHistory]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      resizeTextarea(inputRef.current);
      scrollToBottom(true);
    }
  }, [isOpen, resizeTextarea, scrollToBottom]);

  useEffect(() => {
    resizeTextarea(inputRef.current);
  }, [input, resizeTextarea]);

  // Clear any pending warning-toast timer on unmount.
  useEffect(() => {
    return () => {
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    };
  }, []);

  // When a response finishes, return focus to the input so the user can type
  // straight away (the focus ring also highlights the box).
  useEffect(() => {
    const responding = isStreaming || isWaiting;
    if (respondingRef.current && !responding && isOpen && isConnected) {
      inputRef.current?.focus({ preventScroll: true });
    }
    respondingRef.current = responding;
  }, [isStreaming, isWaiting, isOpen, isConnected]);

  const toggleChat = () => {
    const willOpen = !isOpenRef.current;
    setIsOpen(willOpen);
    setHasUnread(false);
    if (!willOpen) return;

    historyRequestedRef.current = false;
    // Refresh auth first so a just-logged-in user is recognized without a reload,
    // then load history for the (possibly upgraded) session id.
    refreshAuth().finally(() => {
      if (messagesRef.current.length === 0) requestHistory();
    });
  };

  const sendMessage = (text?: string) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed || isStreaming || isWaiting || !socketRef.current?.connected) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: trimmed, timestamp: Date.now() },
    ]);

    streamEndedRef.current = false;
    setIsWaiting(true);
    socketRef.current.emit("chatMessage", {
      message: trimmed,
      session_id: sessionIdRef.current,
      ...(tokenRef.current ? { token: tokenRef.current } : {}),
    });

    setInput("");
    userScrolledUp.current = false;
    resizeTextarea(inputRef.current);
  };

  const clearChat = useCallback(() => {
    streamEndedRef.current = true;
    setIsStreaming(false);
    setIsWaiting(false);
    currentBotMessage.current = "";
    setStatus("");
    setHasUnread(false);
    userScrolledUp.current = false;
    setMessages([]);
    setShowClearConfirm(false);

    const socket = socketRef.current;
    if (socket?.connected) {
      socket.emit("chatClear", { session_id: sessionIdRef.current });
    }
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <>
      {/* Floating Toggle */}
      <button
        onClick={toggleChat}
        aria-label={isOpen ? "Close chat" : "Open chat"}
        className={`fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full border transition-all duration-300 ${
          isOpen
            ? "rotate-90 border-violet-500/40 bg-[#11152a] text-slate-200"
            : "border-violet-500/40 bg-violet-600 text-white hover:bg-violet-500 hover:scale-105"
        }`}
      >
        {isOpen ? <X size={22} /> : <MessageCircle size={24} />}
        {hasUnread && !isOpen && (
          <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-rose-500 ring-2 ring-[#0d1020] animate-pulse" />
        )}
      </button>

      {/* Chat Window */}
      <div
        className={`fixed bottom-24 right-6 z-40 flex flex-col overflow-hidden rounded-2xl border border-violet-900/40 bg-[#0d1020] shadow-2xl transition-all duration-300 ease-out ${
          isOpen
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 translate-y-4 scale-95 pointer-events-none"
        } w-[min(440px,calc(100vw-2rem))] h-[min(640px,calc(100vh-6rem))]`}
        aria-label="SafeNet AI"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center gap-3 border-b border-violet-900/40 bg-[#11152a] px-4 py-3 text-slate-100">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-700/50 bg-violet-500/10">
            <Sparkles size={15} className="text-violet-300" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold tracking-wide text-slate-100">
              SafeNet AI
            </h2>
            <p className="text-[11px] text-slate-400">
              {!isConnected ? (
                <span className="flex items-center gap-1 text-rose-300">
                  <WifiOff size={10} />
                  Reconnecting…
                </span>
              ) : isStreaming ? (
                <span className="flex items-center gap-1.5 text-violet-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-400" />
                  Responding…
                </span>
              ) : (
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Online
                </span>
              )}
            </p>
          </div>
          <button
            onClick={() => setShowClearConfirm(true)}
            disabled={!isConnected || isStreaming || messages.length === 0}
            aria-label="Clear chat"
            title="Clear chat"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-violet-500/20 hover:text-violet-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
          >
            <Trash2 size={16} />
          </button>
          <button
            onClick={toggleChat}
            aria-label="Close chat"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-violet-500/20 hover:text-violet-200 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Messages */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          aria-live="polite"
          className="flex-1 space-y-3 overflow-y-auto bg-linear-to-b from-[#0d1020] to-[#11152a] px-4 py-4 scroll-smooth"
        >
          {isLoadingHistory && messages.length === 0 && (
            <div className="flex h-full items-center justify-center">
              <span className="flex gap-1.5">
                <span className="h-2 w-2 animate-bounce rounded-full bg-violet-500 [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-violet-500 [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-violet-500 [animation-delay:300ms]" />
              </span>
            </div>
          )}

          {!isLoadingHistory && messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-5 pb-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-900/40 bg-violet-500/10">
                <Bot size={28} className="text-violet-300" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-100">
                  How can I help you?
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Ask a question to get started.
                </p>
              </div>
              {isConnected && (
                <div className="flex flex-wrap justify-center gap-2 px-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => sendMessage(prompt)}
                      className="rounded-full border border-violet-900/50 bg-violet-500/10 px-3 py-1.5 text-xs text-violet-200 hover:bg-violet-500/20 hover:border-violet-500/60 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {messages.map((m, i) => {
            const isLastBotMessage =
              m.role === "bot" && i === messages.length - 1 && isStreaming;

            return (
              <div
                key={`${m.timestamp}-${i}`}
                className={`flex flex-col gap-1 ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
                onMouseEnter={() => setHoveredTimestamp(m.timestamp)}
                onMouseLeave={() => setHoveredTimestamp(null)}
              >
                <div
                  className={`group relative max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                    m.role === "user"
                      ? "rounded-br-none bg-linear-to-br from-violet-600/90 to-indigo-600/90 text-white"
                      : m.isError
                      ? "rounded-bl-none border border-rose-800/50 bg-rose-950/40 text-slate-100"
                      : "rounded-bl-none border border-violet-900/40 bg-[#151a31] text-slate-100"
                  }`}
                >
                  {m.role === "user" ? (
                    <p className="wrap-break-word whitespace-pre-wrap">{m.text}</p>
                  ) : (
                    <>
                      <div className={`mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-wider ${m.isError ? "text-rose-400" : "text-slate-400"}`}>
                        <Bot size={11} />
                        Assistant
                        {m.isError && <AlertTriangle size={10} className="ml-0.5" />}
                      </div>
                      <div className="prose-sm max-w-none wrap-break-word">
                        <BotMarkdown>{m.text}</BotMarkdown>
                      </div>
                    </>
                  )}
                  {isLastBotMessage && (
                    <span className="ml-0.5 inline-block h-3.5 w-0.5 animate-pulse rounded-full bg-violet-300 align-middle" />
                  )}
                </div>
                <span
                  className={`px-1 text-[10px] text-slate-500 transition-opacity duration-150 ${
                    hoveredTimestamp === m.timestamp
                      ? "opacity-100"
                      : "opacity-0"
                  }`}
                >
                  {formatTime(m.timestamp)}
                </span>
              </div>
            );
          })}

          {/* Thinking / waiting bubble */}
          {isWaiting && !isStreaming && (
            <div className="flex flex-col gap-1 items-start">
              <div className="rounded-2xl rounded-bl-none border border-violet-900/40 bg-[#151a31] px-4 py-3 text-sm shadow-sm">
                <div className="mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400">
                  <Bot size={11} />
                  Assistant
                </div>
                {status ? (
                  <span className="flex items-center gap-2 text-xs text-violet-300">
                    <span className="flex gap-1">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:0ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:300ms]" />
                    </span>
                    {status}
                  </span>
                ) : (
                  <span className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="flex gap-1">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500 [animation-delay:0ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500 [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500 [animation-delay:300ms]" />
                    </span>
                    Thinking…
                  </span>
                )}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Clear Confirmation Overlay */}
        {showClearConfirm && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0d1020]/85 backdrop-blur-sm">
            <div className="mx-4 w-full max-w-xs rounded-2xl border border-violet-900/40 bg-[#11152a] p-5 shadow-2xl">
              <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/10 mx-auto">
                <Trash2 size={18} className="text-rose-400" />
              </div>
              <h3 className="mt-3 text-center text-sm font-semibold text-slate-100">
                Clear conversation?
              </h3>
              <p className="mt-1.5 text-center text-xs text-slate-400">
                This will permanently remove your conversation history and
                cannot be undone.
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 rounded-xl border border-violet-900/40 bg-transparent py-2 text-xs font-medium text-slate-300 hover:bg-violet-500/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={clearChat}
                  className="flex-1 rounded-xl bg-rose-600 py-2 text-xs font-medium text-white hover:bg-rose-500 transition-colors"
                >
                  Clear chat
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Scroll to Bottom Button */}
        {showScrollBtn && (
          <div className="absolute bottom-22 left-1/2 -translate-x-1/2 z-10">
            <button
              onClick={() => {
                userScrolledUp.current = false;
                scrollToBottom(true);
              }}
              className="flex items-center gap-1.5 rounded-full border border-violet-900/40 bg-[#11152a]/95 px-3 py-1.5 text-xs text-violet-200 shadow-lg backdrop-blur-sm hover:bg-[#1a1f3a] transition-colors"
            >
              <ChevronDown size={13} />
              Scroll to bottom
            </button>
          </div>
        )}

        {/* Warning Toast */}
        {warning && (
          <div className="absolute bottom-22 left-1/2 z-20 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2">
            <div className="flex items-start gap-2 rounded-xl border border-amber-700/50 bg-[#1a1508]/95 px-3 py-2.5 text-xs text-amber-200 shadow-lg backdrop-blur-sm">
              <AlertTriangle size={13} className="mt-px shrink-0 text-amber-400" />
              <span className="flex-1 leading-relaxed">{warning}</span>
              <button
                onClick={() => setWarning(null)}
                className="shrink-0 text-amber-400/60 hover:text-amber-200"
                aria-label="Dismiss warning"
              >
                <X size={13} />
              </button>
            </div>
          </div>
        )}

        {/* Input */}
        <div className="border-t border-violet-900/40 bg-[#11152a] px-4 py-3.5">
          {!isConnected && (
            <div className="mb-2 flex items-center justify-center gap-1.5 rounded-lg border border-amber-700/50 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">
              <WifiOff size={12} />
              Connection lost — reconnecting…
            </div>
          )}

          <div className="flex items-end gap-2 rounded-xl border border-violet-900/40 bg-[#151a31] px-3 py-2 focus-within:border-violet-500/60 focus-within:ring-1 focus-within:ring-violet-500/30 transition-all">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                isConnected
                  ? "Message AI Assistant…"
                  : "Waiting for connection…"
              }
              rows={1}
              disabled={isStreaming || isWaiting || !isConnected}
              className="w-full resize-none bg-transparent text-sm leading-5 text-slate-100 placeholder-slate-500 outline-none disabled:opacity-50"
              style={{ height: "40px", overflowY: "hidden", outline: "none" }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isStreaming || isWaiting || !isConnected}
              aria-label="Send message"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white transition-all hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 disabled:hover:scale-100"
            >
              <Send size={14} className="translate-x-px" />
            </button>
          </div>

          <p className="mt-1.5 text-center text-[10px] text-slate-500">
            <kbd className="font-sans">Enter</kbd> to send ·{" "}
            <kbd className="font-sans">Shift+Enter</kbd> for new line
          </p>
        </div>
      </div>
    </>
  );
}
