"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Users, MessageSquare, BarChart2, LogOut, Shield,
  ChevronRight, Loader2, Send, ArrowLeft, Activity,
  AlertTriangle, ShieldCheck, Clock, Globe, Menu, X,
  KeyRound, Eye, EyeOff,
} from "lucide-react";
import api from "@/lib/api";
import { supervisorLogout } from "@/lib/logout";
import { io, Socket } from "socket.io-client";

// ── Types ──────────────────────────────────────────────────────
interface Supervisor { id: string; firstName: string; lastName: string; email: string; orgId: string; mustChangePassword?: boolean; }
interface Batch      { id: string; name: string; description?: string; }
interface Student    { user_id: number; firstName: string; lastName: string; email: string; }
interface Message    { id: string; senderType: string; senderId: string; senderName: string; content: string; createdAt: string; readAt?: string | null; }
interface Conversation { supervisorId: string; studentId: number; lastMessage: string; lastAt: string; student: { user_id: number; firstName: string; lastName: string; email: string } | null; }
interface ThreatEvent  { id: string; domain: string; isThreat: boolean; threatType: string | null; severity: string | null; score: number; createdAt: string; }
interface StudentDetail { profile: { email: string; firstName: string | null; lastName: string | null; batchName: string | null; lastSeen: string | null; }; stats: { totalScanned: number; threatCount: number; safeCount: number }; topThreatTypes: { type: string; count: number }[]; topDomains: { domain: string; count: number }[]; recentEvents: ThreatEvent[]; }

type View = "batches" | "students" | "chat" | "analytics";

function timeAgo(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function SupervisorDashboard() {
  const router = useRouter();
  const [me, setMe]           = useState<Supervisor | null>(null);
  const [mustChangePw, setMustChangePw] = useState(false);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [view, setView]       = useState<View>("batches");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Change password form
  const [cpCurrent, setCpCurrent]   = useState("");
  const [cpNew, setCpNew]           = useState("");
  const [cpConfirm, setCpConfirm]   = useState("");
  const [cpShowCurrent, setCpShowCurrent] = useState(false);
  const [cpShowNew, setCpShowNew]   = useState(false);
  const [cpLoading, setCpLoading]   = useState(false);
  const [cpError, setCpError]       = useState<string | null>(null);

  // Students
  const [activeBatch, setActiveBatch]   = useState<Batch | null>(null);
  const [students, setStudents]         = useState<Student[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);

  // Analytics drawer
  const [analyticsStudent, setAnalyticsStudent] = useState<Student | null>(null);
  const [detail, setDetail]                     = useState<StudentDetail | null>(null);
  const [detailLoading, setDetailLoading]       = useState(false);

  // Chat
  const [socket, setSocket]             = useState<Socket | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv]     = useState<{ supervisorId: string; studentId: number; studentName: string } | null>(null);
  const [messages, setMessages]         = useState<Message[]>([]);
  const [msgInput, setMsgInput]         = useState("");
  const [msgLoading, setMsgLoading]     = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ── Load profile + batches ───────────────────────────────────
  useEffect(() => {
    api.get("/supervisors/me", { withCredentials: true })
      .then((r) => {
        setMe(r.data.data);
        if (r.data.data?.mustChangePassword) setMustChangePw(true);
      })
      .catch(() => router.push("/supervisor/login"));
    api.get("/supervisors/my-batches", { withCredentials: true })
      .then((r) => setBatches(r.data.data ?? []))
      .catch(() => {});
  }, []);

  // ── Socket setup ─────────────────────────────────────────────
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
    return () => { s.disconnect(); };
  }, []);

  // ── Load conversations ───────────────────────────────────────
  const loadConversations = useCallback(async () => {
    if (!me) return;
    const r = await api.get(`/chat/conversations/${me.id}`, { withCredentials: true });
    setConversations(r.data.data ?? []);
  }, [me]);

  useEffect(() => { if (me && view === "chat") loadConversations(); }, [me, view]);

  // ── Load students for batch ──────────────────────────────────
  async function loadStudents(batch: Batch) {
    setActiveBatch(batch);
    setStudentsLoading(true);
    setView("students");
    try {
      const r = await api.get(`/supervisors/my-batches/${batch.id}/students`, { withCredentials: true });
      setStudents(r.data.data ?? []);
    } finally { setStudentsLoading(false); }
  }

  // ── Open chat with student ───────────────────────────────────
  async function openChat(student: Student) {
    if (!me) return;
    setActiveConv({ supervisorId: me.id, studentId: student.user_id, studentName: `${student.firstName} ${student.lastName}` });
    setMsgLoading(true);
    setView("chat");
    try {
      const r = await api.get(`/chat/dm/${me.id}/${student.user_id}`, { withCredentials: true });
      setMessages(r.data.data ?? []);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } finally { setMsgLoading(false); }
  }

  // ── Open analytics for student ───────────────────────────────
  async function openAnalytics(student: Student) {
    if (!me) return;
    setAnalyticsStudent(student);
    setDetailLoading(true);
    try {
      const r = await api.get(`/activity/${me.orgId}/student/${encodeURIComponent(student.email)}`, { withCredentials: true });
      setDetail(r.data.data);
    } finally { setDetailLoading(false); }
  }

  // ── Send message ─────────────────────────────────────────────
  function sendMessage() {
    if (!socket || !activeConv || !msgInput.trim()) return;
    socket.emit("dm:send", {
      supervisorId: activeConv.supervisorId,
      studentId:    activeConv.studentId,
      content:      msgInput.trim(),
    });
    setMsgInput("");
  }

  // ── Logout ───────────────────────────────────────────────────
  function logout() { supervisorLogout(); }

  const NAV: { key: View; label: string; icon: any }[] = [
    { key: "batches",  label: "My Batches",  icon: Users },
    { key: "chat",     label: "Messages",    icon: MessageSquare },
  ];

  async function submitChangePassword() {
    if (cpNew !== cpConfirm) { setCpError("New passwords don't match."); return; }
    if (cpNew.length < 8) { setCpError("New password must be at least 8 characters."); return; }
    setCpLoading(true); setCpError(null);
    try {
      await api.post("/supervisors/change-password", { currentPassword: cpCurrent, newPassword: cpNew }, { withCredentials: true });
      setMustChangePw(false);
      setMe((prev) => prev ? { ...prev, mustChangePassword: false } : prev);
      setCpCurrent(""); setCpNew(""); setCpConfirm("");
    } catch (e: any) {
      setCpError(e?.response?.data?.message ?? "Failed to change password.");
    } finally { setCpLoading(false); }
  }

  if (!me) return (
    <div className="flex-1 h-screen flex items-center justify-center bg-[#0d0523]">
      <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
    </div>
  );

  // ── Forced password change screen ────────────────────────────
  if (mustChangePw) return (
    <div className="min-h-screen bg-[#0d0523] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mx-auto mb-4">
            <KeyRound className="w-6 h-6 text-amber-400" />
          </div>
          <h1 className="text-xl font-bold text-white">Set Your Password</h1>
          <p className="text-white/40 text-sm mt-1">
            You're using a temporary password.<br />Please set a new one to continue.
          </p>
        </div>

        <div className="bg-white/3 border border-white/8 rounded-2xl p-6 space-y-4">
          {/* Current (temporary) password */}
          <div>
            <label className="text-xs font-semibold text-white/50 uppercase tracking-wider block mb-1.5">Temporary Password</label>
            <div className="relative">
              <input
                type={cpShowCurrent ? "text" : "password"}
                value={cpCurrent}
                onChange={(e) => setCpCurrent(e.target.value)}
                placeholder="Enter temporary password"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 pr-10 text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-violet-500"
              />
              <button type="button" onClick={() => setCpShowCurrent(!cpShowCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                {cpShowCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* New password */}
          <div>
            <label className="text-xs font-semibold text-white/50 uppercase tracking-wider block mb-1.5">New Password</label>
            <div className="relative">
              <input
                type={cpShowNew ? "text" : "password"}
                value={cpNew}
                onChange={(e) => setCpNew(e.target.value)}
                placeholder="Min. 8 characters"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 pr-10 text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-violet-500"
              />
              <button type="button" onClick={() => setCpShowNew(!cpShowNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                {cpShowNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm password */}
          <div>
            <label className="text-xs font-semibold text-white/50 uppercase tracking-wider block mb-1.5">Confirm New Password</label>
            <input
              type="password"
              value={cpConfirm}
              onChange={(e) => setCpConfirm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitChangePassword()}
              placeholder="Re-enter new password"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-violet-500"
            />
          </div>

          {cpError && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">{cpError}</div>
          )}

          <button
            onClick={submitChangePassword}
            disabled={cpLoading || !cpCurrent || !cpNew || !cpConfirm}
            className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {cpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
            {cpLoading ? "Updating…" : "Set New Password & Continue"}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#0d0523] text-white overflow-hidden">

      {/* ── Sidebar ── */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#080318] border-r border-white/8 flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        {/* Logo */}
        <div className="px-5 py-5 border-b border-white/8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center"><Shield className="w-4 h-4" /></div>
            <div>
              <div className="text-sm font-bold text-white">SafeNet</div>
              <div className="text-[10px] text-white/40">Supervisor Portal</div>
            </div>
          </div>
        </div>

        {/* Profile */}
        <div className="px-4 py-3 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-violet-500/20 text-violet-300 flex items-center justify-center text-sm font-bold">
              {me.firstName[0]}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate">{me.firstName} {me.lastName}</div>
              <div className="text-[11px] text-white/40 truncate">{me.email}</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => { setView(key); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                view === key || (view === "students" && key === "batches")
                  ? "bg-violet-600/20 text-violet-300 border border-violet-500/20"
                  : "text-white/50 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </nav>

        <div className="px-3 pb-4">
          <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-white/8 bg-[#080318]">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-white/8 text-white/60">
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-base font-bold text-white">
            {view === "batches" ? "My Batches" : view === "students" ? `${activeBatch?.name ?? "Students"}` : view === "chat" ? "Messages" : "Analytics"}
          </h1>
        </div>

        <div className="flex-1 overflow-auto">

          {/* ════ BATCHES ════ */}
          {view === "batches" && (
            <div className="p-5 space-y-4">
              {batches.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-white/30">
                  <Users className="w-10 h-10 mb-3 opacity-40" />
                  <p>No batches assigned yet.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {batches.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => loadStudents(b)}
                      className="bg-white/3 border border-white/8 rounded-2xl p-5 text-left hover:bg-white/6 hover:border-violet-500/30 transition-all group"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-9 h-9 rounded-xl bg-violet-500/15 text-violet-400 flex items-center justify-center">
                          <Users className="w-4 h-4" />
                        </div>
                        <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-violet-400 transition-colors" />
                      </div>
                      <div className="text-sm font-bold text-white">{b.name}</div>
                      {b.description && <div className="text-xs text-white/40 mt-1 truncate">{b.description}</div>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ════ STUDENTS ════ */}
          {view === "students" && (
            <div className="p-5 space-y-4">
              <button onClick={() => setView("batches")} className="flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Batches
              </button>
              {studentsLoading ? (
                <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-violet-400" /></div>
              ) : students.length === 0 ? (
                <div className="text-center py-20 text-white/30 text-sm">No students in this batch.</div>
              ) : (
                <div className="bg-white/3 border border-white/8 rounded-2xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/8 bg-white/3">
                        <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-white/40">Name</th>
                        <th className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-white/40">Email</th>
                        <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-white/40 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((s) => (
                        <tr key={s.user_id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                          <td className="px-4 py-3 font-medium text-white">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-violet-500/20 text-violet-300 text-xs font-bold flex items-center justify-center shrink-0">
                                {s.firstName[0]}
                              </div>
                              {s.firstName} {s.lastName}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-white/50 text-xs">{s.email}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openAnalytics(s)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/12 text-white/70 text-xs font-semibold transition-colors"
                              >
                                <BarChart2 className="w-3.5 h-3.5" /> Analytics
                              </button>
                              <button
                                onClick={() => openChat(s)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors"
                              >
                                <MessageSquare className="w-3.5 h-3.5" /> Message
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ════ CHAT ════ */}
          {view === "chat" && (
            <div className="flex h-full">
              {/* Conversation list */}
              <div className={`w-full sm:w-72 border-r border-white/8 flex flex-col ${activeConv ? "hidden sm:flex" : "flex"}`}>
                <div className="px-4 py-3 border-b border-white/8">
                  <p className="text-xs font-bold uppercase tracking-wider text-white/40">Conversations</p>
                </div>
                {conversations.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-white/30 text-sm p-6 text-center">
                    No messages yet.<br />Go to Students to start a chat.
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto divide-y divide-white/5">
                    {conversations.map((c) => (
                      <button
                        key={`${c.supervisorId}-${c.studentId}`}
                        onClick={async () => {
                          if (!c.student) return;
                          await openChat({ user_id: c.student.user_id, firstName: c.student.firstName, lastName: c.student.lastName, email: c.student.email });
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-white/5 transition-colors ${activeConv?.studentId === c.studentId ? "bg-violet-600/15 border-r-2 border-violet-500" : ""}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-violet-500/20 text-violet-300 text-xs font-bold flex items-center justify-center shrink-0">
                            {c.student?.firstName?.[0] ?? "?"}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-white truncate">{c.student ? `${c.student.firstName} ${c.student.lastName}` : "Unknown"}</div>
                            <div className="text-xs text-white/40 truncate">{c.lastMessage}</div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Message thread */}
              {activeConv ? (
                <div className="flex-1 flex flex-col">
                  {/* Thread header */}
                  <div className="flex items-center gap-3 px-4 py-3 border-b border-white/8 bg-[#080318]">
                    <button onClick={() => setActiveConv(null)} className="sm:hidden p-1 text-white/50 hover:text-white">
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="w-8 h-8 rounded-full bg-violet-500/20 text-violet-300 text-sm font-bold flex items-center justify-center">
                      {activeConv.studentName[0]}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{activeConv.studentName}</div>
                      <div className="text-[11px] text-white/40">Student</div>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {msgLoading ? (
                      <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-violet-400" /></div>
                    ) : messages.length === 0 ? (
                      <div className="flex items-center justify-center h-full text-white/30 text-sm">No messages yet. Say hello!</div>
                    ) : messages.map((m) => {
                      const isMine = m.senderType === "supervisor";
                      return (
                        <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-xs lg:max-w-md rounded-2xl px-4 py-2.5 ${isMine ? "bg-violet-600 text-white rounded-br-sm" : "bg-white/8 text-white rounded-bl-sm"}`}>
                            <p className="text-sm leading-relaxed">{m.content}</p>
                            <p className="text-[10px] mt-1 opacity-60 text-right">{timeAgo(m.createdAt)}</p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input */}
                  <div className="p-4 border-t border-white/8 bg-[#080318]">
                    <div className="flex gap-3">
                      <input
                        value={msgInput}
                        onChange={(e) => setMsgInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), sendMessage())}
                        placeholder="Type a message…"
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-violet-500"
                      />
                      <button
                        onClick={sendMessage}
                        disabled={!msgInput.trim()}
                        className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white transition-colors"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 hidden sm:flex items-center justify-center text-white/20 text-sm">
                  Select a conversation
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Student Analytics Drawer ── */}
      {analyticsStudent && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/60 backdrop-blur-sm" onClick={() => { setAnalyticsStudent(null); setDetail(null); }} />
          <div className="w-full max-w-md bg-[#0d0523] border-l border-white/10 overflow-y-auto flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 sticky top-0 bg-[#0d0523] z-10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-violet-500/20 text-violet-300 text-sm font-bold flex items-center justify-center">
                  {analyticsStudent.firstName[0]}
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{analyticsStudent.firstName} {analyticsStudent.lastName}</div>
                  <div className="text-xs text-white/40">Threat Analytics</div>
                </div>
              </div>
              <button onClick={() => { setAnalyticsStudent(null); setDetail(null); }} className="text-white/40 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex-1 flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-violet-400" /></div>
            ) : detail ? (
              <div className="p-6 space-y-6">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Scanned", value: detail.stats.totalScanned, color: "text-violet-400" },
                    { label: "Threats", value: detail.stats.threatCount,  color: "text-red-400" },
                    { label: "Safe",    value: detail.stats.safeCount,    color: "text-emerald-400" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-white/4 border border-white/8 rounded-xl p-3 text-center">
                      <div className={`text-xl font-bold ${color}`}>{value}</div>
                      <div className="text-[11px] text-white/30 mt-0.5">{label}</div>
                    </div>
                  ))}
                </div>

                {/* Safety bar */}
                {detail.stats.totalScanned > 0 && (() => {
                  const r = Math.round((detail.stats.safeCount / detail.stats.totalScanned) * 100);
                  return (
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-white/40 font-semibold">Safety Rate</span>
                        <span className={`font-bold ${r >= 80 ? "text-emerald-400" : r >= 60 ? "text-amber-400" : "text-red-400"}`}>{r}%</span>
                      </div>
                      <div className="h-2 bg-white/8 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${r >= 80 ? "bg-emerald-500" : r >= 60 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${r}%` }} />
                      </div>
                    </div>
                  );
                })()}

                {/* Top threat types */}
                {detail.topThreatTypes.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-white/40 mb-3">Top Threat Types</h3>
                    <div className="space-y-2">
                      {detail.topThreatTypes.map(({ type, count }) => (
                        <div key={type} className="flex items-center justify-between text-sm">
                          <span className="text-white/70">{type.replace(/_/g, " ")}</span>
                          <span className="text-red-400 font-bold text-xs">{count}×</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Top risky domains */}
                {detail.topDomains.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-white/40 mb-3">Risky Domains</h3>
                    <div className="space-y-2">
                      {detail.topDomains.map(({ domain, count }) => (
                        <div key={domain} className="flex items-center gap-3 bg-red-500/5 border border-red-500/10 rounded-xl px-3 py-2">
                          <Globe className="w-3.5 h-3.5 text-red-400 shrink-0" />
                          <span className="flex-1 text-sm text-white/70 font-mono truncate">{domain}</span>
                          <span className="text-xs font-bold text-red-400 shrink-0">{count}×</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent events */}
                {detail.recentEvents.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-white/40 mb-3">Recent Activity</h3>
                    <div className="space-y-2">
                      {detail.recentEvents.slice(0, 20).map((e) => (
                        <div key={e.id} className="flex items-start gap-3 p-3 bg-white/3 border border-white/8 rounded-xl">
                          <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${e.isThreat ? "bg-red-500" : "bg-emerald-500"}`} />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-white truncate">{e.domain}</div>
                            {e.isThreat && e.threatType && (
                              <div className="text-xs text-red-400 mt-0.5">{e.threatType.replace(/_/g, " ")}</div>
                            )}
                          </div>
                          <span className="text-[11px] text-white/30 shrink-0">{timeAgo(e.createdAt)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Message this student button */}
                <button
                  onClick={() => {
                    setAnalyticsStudent(null);
                    openChat(analyticsStudent);
                  }}
                  className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" /> Message {analyticsStudent.firstName}
                </button>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-white/30 text-sm">No data available.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
