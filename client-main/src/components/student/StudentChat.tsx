"use client";
import React, { useState, useEffect, useRef } from "react";
import { Loader2, Send, ArrowLeft, MessageSquare, Globe } from "lucide-react";
import api from "@/lib/api";
import { io, Socket } from "socket.io-client";

interface Message      { id: string; senderType: string; senderId: string; senderName: string; content: string; createdAt: string; }
interface Conversation { supervisorId: string; studentId: number; lastMessage: string; lastAt: string; supervisor: { id: string; firstName: string; lastName: string; email: string } | null; }
interface BroadcastMsg { id: string; senderName: string; content: string; createdAt: string; }

function timeAgo(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

interface Props { studentId: number; orgId: string; }

export default function StudentChat({ studentId, orgId }: Props) {
  const [socket, setSocket]               = useState<Socket | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [broadcasts, setBroadcasts]       = useState<BroadcastMsg[]>([]);
  const [activeTab, setActiveTab]         = useState<"dms" | "announcements">("dms");
  const [activeConv, setActiveConv]       = useState<Conversation | null>(null);
  const [messages, setMessages]           = useState<Message[]>([]);
  const [msgInput, setMsgInput]           = useState("");
  const [loading, setLoading]             = useState(true);
  const [msgLoading, setMsgLoading]       = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ── Load conversations + broadcasts ─────────────────────────
  useEffect(() => {
    Promise.all([
      api.get("/chat/my-conversations",    { withCredentials: true }),
      api.get(`/chat/broadcast/${orgId}`,  { withCredentials: true }),
    ]).then(([convRes, broadRes]) => {
      setConversations(convRes.data.data ?? []);
      setBroadcasts(broadRes.data.data ?? []);
    }).finally(() => setLoading(false));
  }, [orgId]);

  // ── Socket ───────────────────────────────────────────────────
  useEffect(() => {
    const s = io(process.env.NEXT_PUBLIC_API_URL!, {
      withCredentials: true,
      transports: ["websocket"],
    });
    setSocket(s);
    s.on("dm:message", (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    });
    s.on("broadcast:message", (msg: BroadcastMsg) => {
      setBroadcasts((prev) => [...prev, msg]);
    });
    return () => { s.disconnect(); };
  }, []);

  // ── Open conversation ────────────────────────────────────────
  async function openConv(conv: Conversation) {
    if (!conv.supervisor) return;
    setActiveConv(conv);
    setMsgLoading(true);
    try {
      const r = await api.get(`/chat/dm/${conv.supervisorId}/${studentId}`, { withCredentials: true });
      setMessages(r.data.data ?? []);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } finally { setMsgLoading(false); }
  }

  // ── Send message ─────────────────────────────────────────────
  function sendMessage() {
    if (!socket || !activeConv || !msgInput.trim()) return;
    socket.emit("dm:send", {
      supervisorId: activeConv.supervisorId,
      studentId,
      content: msgInput.trim(),
    });
    setMsgInput("");
  }

  if (loading) return (
    <div className="flex items-center justify-center py-16"><Loader2 className="w-5 h-5 animate-spin text-violet-400" /></div>
  );

  return (
    <div className="flex flex-col h-[600px] bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-white/8">
        {(["dms", "announcements"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setActiveConv(null); }}
            className={`flex-1 py-3 text-sm font-semibold transition-colors ${
              activeTab === tab
                ? "text-violet-700 dark:text-violet-300 border-b-2 border-violet-500"
                : "text-slate-500 dark:text-white/40 hover:text-slate-700 dark:hover:text-white"
            }`}
          >
            {tab === "dms" ? "Messages" : "Announcements"}
          </button>
        ))}
      </div>

      {/* ── DMs ── */}
      {activeTab === "dms" && (
        <div className="flex flex-1 overflow-hidden">
          {/* Conversation list */}
          <div className={`w-full sm:w-56 border-r border-slate-200 dark:border-white/8 flex flex-col ${activeConv ? "hidden sm:flex" : "flex"}`}>
            {conversations.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-slate-400 dark:text-white/30 text-xs text-center p-4">
                Your supervisors will appear here once they message you.
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5">
                {conversations.map((c) => (
                  <button
                    key={c.supervisorId}
                    onClick={() => openConv(c)}
                    className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors ${activeConv?.supervisorId === c.supervisorId ? "bg-violet-50 dark:bg-violet-600/10 border-r-2 border-violet-500" : ""}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-violet-500/20 text-violet-600 dark:text-violet-300 text-xs font-bold flex items-center justify-center shrink-0">
                        {c.supervisor?.firstName?.[0] ?? "?"}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-800 dark:text-white truncate">
                          {c.supervisor ? `${c.supervisor.firstName} ${c.supervisor.lastName}` : "Supervisor"}
                        </div>
                        <div className="text-xs text-slate-400 dark:text-white/30 truncate">{c.lastMessage}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Thread */}
          {activeConv ? (
            <div className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-white/8">
                <button onClick={() => setActiveConv(null)} className="sm:hidden text-slate-400 hover:text-slate-700">
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="w-7 h-7 rounded-full bg-violet-500/20 text-violet-600 dark:text-violet-300 text-xs font-bold flex items-center justify-center">
                  {activeConv.supervisor?.firstName?.[0] ?? "S"}
                </div>
                <span className="text-sm font-bold text-slate-800 dark:text-white">
                  {activeConv.supervisor ? `${activeConv.supervisor.firstName} ${activeConv.supervisor.lastName}` : "Supervisor"}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {msgLoading ? (
                  <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-violet-400" /></div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-slate-400 dark:text-white/30 text-sm">No messages yet.</div>
                ) : messages.map((m) => {
                  const isMine = m.senderType === "student";
                  return (
                    <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-xs rounded-2xl px-4 py-2.5 ${isMine ? "bg-violet-600 text-white rounded-br-sm" : "bg-slate-100 dark:bg-white/8 text-slate-800 dark:text-white rounded-bl-sm"}`}>
                        <p className="text-sm leading-relaxed">{m.content}</p>
                        <p className="text-[10px] mt-1 opacity-60 text-right">{timeAgo(m.createdAt)}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-3 border-t border-slate-200 dark:border-white/8">
                <div className="flex gap-2">
                  <input
                    value={msgInput}
                    onChange={(e) => setMsgInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), sendMessage())}
                    placeholder="Type a message…"
                    className="flex-1 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/30 focus:outline-none focus:border-violet-500"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!msgInput.trim()}
                    className="px-3 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 hidden sm:flex items-center justify-center text-slate-400 dark:text-white/30 text-sm">
              Select a conversation
            </div>
          )}
        </div>
      )}

      {/* ── Announcements ── */}
      {activeTab === "announcements" && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {broadcasts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-white/30 text-sm gap-2">
              <MessageSquare className="w-8 h-8 opacity-30" />
              No announcements from your organisation yet.
            </div>
          ) : broadcasts.map((m) => (
            <div key={m.id} className="bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 rounded-xl px-4 py-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-violet-700 dark:text-violet-300">{m.senderName}</span>
                <span className="text-[11px] text-slate-400 dark:text-white/30">{timeAgo(m.createdAt)}</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-white/80 leading-relaxed">{m.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
