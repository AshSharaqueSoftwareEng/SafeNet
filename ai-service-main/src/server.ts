import "dotenv/config"; // load .env first, before any module reads process.env
import "./service/config/config"; // then validate required env vars

import express from "express";
import http from "http";
import { Server } from "socket.io";
import { HumanMessage } from "@langchain/core/messages";
import {
  clearChatHistory,
  getChatHistory,
  getRunnable,
} from "./service/ai/agent";
import { CONFIG } from "./service/config/config";

// Sentinel returned when the authenticated user's role is not permitted to use
// the assistant (organisation / supervisor / admin). Distinct from `null`, which
// means "anonymous or context unavailable" and is allowed to proceed.
const BLOCKED_CONTEXT = { blocked: true } as const;

async function fetchUserContext(
  token: string,
): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(`${CONFIG.SERVER_URL}/user/ai-context`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    // 403 = this role is barred from the assistant (CHATBOT_NOT_ALLOWED).
    if (res.status === 403) return { ...BLOCKED_CONTEXT };
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: Record<string, unknown> };
    return json?.data ?? null;
  } catch {
    return null;
  }
}

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

function getSessionId(data: { session_id?: unknown } | undefined): string {
  return typeof data?.session_id === "string" ? data.session_id.trim() : "";
}

function extractText(content: unknown): string {
  if (typeof content === "string") return content;
  if (typeof content === "number" || typeof content === "boolean")
    return String(content);
  if (content == null) return "";

  if (Array.isArray(content)) {
    return content
      .map((block) => {
        if (typeof block === "string") return block;
        if (block && typeof block === "object" && "text" in block)
          return typeof block.text === "string" ? block.text : "";
        return "";
      })
      .join("");
  }

  try {
    return JSON.stringify(content);
  } catch {
    return String(content);
  }
}

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  let lastMessageTime = 0;
  let cachedUserContext: Record<string, unknown> | null | undefined = undefined;
  let cachedUserContextAt = 0;
  const USER_CONTEXT_TTL_MS = 5 * 60 * 1000;

  socket.on("chatClear", async (data: { session_id: string } | undefined) => {
    try {
      const sessionId = getSessionId(data);
      if (!sessionId) {
        socket.emit("chatClearResult", { ok: false });
        return;
      }

      const cleared = await clearChatHistory(sessionId);
      socket.emit("chatClearResult", { ok: true, cleared });
    } catch (error) {
      console.error("chatClear failed:", { error, socketId: socket.id });
      socket.emit("chatClearResult", { ok: false });
    }
  });

  socket.on(
    "chatHistory",
    async (data: { session_id: string; limit?: number } | undefined) => {
      try {
        const sessionId = getSessionId(data);
        if (!sessionId) {
          socket.emit("chatHistoryResult", { messages: [] });
          return;
        }

        const limit = Number.isFinite(data?.limit)
          ? Math.max(1, Math.min(100, data!.limit!))
          : 20;

        const history = await getChatHistory(sessionId);

        const normalized = history
          .filter((m: any) => {
            const t = typeof m?._getType === "function" ? m._getType() : "";
            return t === "human" || t === "ai";
          })
          .map((m: any) => {
            const t = m._getType();
            return {
              role: t === "human" ? ("user" as const) : ("bot" as const),
              text: extractText(m.content),
              timestamp: Date.now(),
            };
          });

        const sliced = normalized.slice(Math.max(0, normalized.length - limit));
        socket.emit("chatHistoryResult", { messages: sliced });
      } catch (error) {
        console.error("chatHistory failed:", { error, socketId: socket.id });
        socket.emit("chatHistoryResult", { messages: [] });
      }
    },
  );

  socket.on(
    "chatMessage",
    async (data: { message: string; session_id: string; token?: string }) => {
      const MAX_MESSAGE_LENGTH = 4000;
      if (
        !data ||
        typeof data.message !== "string" ||
        typeof data.session_id !== "string" ||
        data.message.trim().length === 0
      ) {
        console.warn(`[AI:SOCKET] chatMessage rejected — invalid payload from socket: ${socket.id}`);
        socket.emit("chatEnd", { status: "error" });
        return;
      }
      if (data.message.length > MAX_MESSAGE_LENGTH) {
        console.warn(`[AI:SOCKET] chatMessage rejected — message too long (${data.message.length} chars), session: ${data.session_id}`);
        socket.emit("chatWarning", {
          type: "too_long",
          message: `Message too long. Please keep it under ${MAX_MESSAGE_LENGTH} characters.`,
        });
        socket.emit("chatEnd", { status: "error" });
        return;
      }

      const now = Date.now();
      if (now - lastMessageTime < 1000) {
        console.warn(`[AI:SOCKET] chatMessage throttled — session: ${data.session_id}`);
        socket.emit("chatWarning", {
          type: "throttled",
          message: "You're sending messages too quickly. Please wait a moment.",
        });
        socket.emit("chatEnd", { status: "throttled" });
        return;
      }
      lastMessageTime = now;

      console.log(`[AI:SOCKET] chatMessage received — session: ${data.session_id}, length: ${data.message.length} chars, authenticated: ${!!data.token}`);

      let cancelled = false;
      let ended = false;

      const endOnce = (
        status: "success" | "timeout" | "error",
        chunk?: string,
      ) => {
        if (ended) return;
        ended = true;
        if (chunk) socket.emit("chatStream", { chunk });
        socket.emit("chatEnd", { status });
      };

      const onDisconnect = () => {
        cancelled = true;
      };

      // Stop work quickly if the client goes away mid-stream.
      socket.once("disconnect", onDisconnect);

      const timeout = setTimeout(() => {
        cancelled = true;
        endOnce("timeout", "\n\nRequest timed out. Please try again.");
      }, 60000 * 2); // 2 minutes

      try {
        socket.emit("agentState", { status: "Analyzing your request..." });

        const runnable = await getRunnable();
        // Re-fetch when: we've never looked; or a token is now present and either
        // we previously cached an anonymous (null) context — e.g. the user logged
        // in after opening the chat — or the cache has gone stale.
        const needsUserContext =
          cachedUserContext === undefined ||
          (!!data.token &&
            (cachedUserContext === null ||
              Date.now() - cachedUserContextAt > USER_CONTEXT_TTL_MS));
        if (needsUserContext) {
          cachedUserContext = data.token
            ? await fetchUserContext(data.token)
            : null;
          cachedUserContextAt = Date.now();
        }

        // Roles barred from the assistant (org/supervisor/admin) — refuse before
        // running the agent. Anonymous visitors and students fall through.
        if (cachedUserContext?.blocked === true) {
          console.warn(`[AI:SOCKET] chatMessage blocked — role not permitted, session: ${data.session_id}`);
          socket.emit("chatWarning", {
            type: "not_allowed",
            message:
              "The SafeNet assistant is available to students and visitors only.",
          });
          endOnce("error");
          return;
        }

        const ctxType = cachedUserContext?.type ?? (cachedUserContext ? "unknown" : "anonymous");
        console.log(`[AI:SOCKET] user context — session: ${data.session_id}, type: ${ctxType}`);

        const config = {
          configurable: {
            thread_id: data.session_id,
            ...(data.token ? { token: data.token } : {}),
            ...(cachedUserContext ? { userContext: cachedUserContext } : {}),
          },
        };

        const stream = await runnable.streamEvents(
          { messages: [new HumanMessage(data.message)] },
          { ...config, version: "v2" },
        );

        for await (const event of stream) {
          if (cancelled || !socket.connected) break;

          if (event.event === "on_chat_model_stream") {
            if (!ended) {
              const text = extractText(event.data.chunk?.content);
              if (text) socket.emit("chatStream", { chunk: text });
            }
          } else if (event.event === "on_chat_model_end") {
            const hasToolCalls = event.data?.output?.tool_calls?.length > 0;
            if (!hasToolCalls) endOnce("success");
          } else if (event.event === "on_tool_start") {
            if (!ended) {
              const toolName = event.name ?? "";
              const inputPreview = JSON.stringify(event.data?.input ?? {}).slice(0, 150);
              console.log(`[AI:STREAM] tool_start — ${toolName} | input: ${inputPreview} | session: ${data.session_id}`);
              const status =
                toolName === "checkOriginIsSafeToAccess"
                  ? "Scanning URL for threats..."
                  : toolName === "searchKnowledgeBase"
                    ? "Searching knowledge base..."
                    : toolName === "listBlogs"
                        ? "Fetching blog articles..."
                        : toolName === "getSecurityTips"
                          ? "Loading security tips..."
                          : toolName === "getUserProgress"
                            ? "Loading your progress..."
                            : toolName === "getPricingPlans"
                            ? "Checking our plans..."
                            : toolName === "getPlatformOverview" ||
                                toolName === "getUsageGuide" ||
                                toolName === "getOrganizationOffering"
                              ? "Looking that up..."
                              : "Processing...";
              socket.emit("agentState", { status });
            }
          } else if (event.event === "on_tool_end") {
            if (!ended) {
              const toolName = event.name ?? "";
              const outputPreview = String(event.data?.output ?? "").slice(0, 200);
              console.log(`[AI:STREAM] tool_end — ${toolName} | output: ${outputPreview} | session: ${data.session_id}`);
              socket.emit("agentState", { status: "Thinking..." });
            }
          }
        }

        if (!ended && !cancelled && socket.connected) {
          endOnce("success");
        }
      } catch (error) {
        console.error("Chat processing failed:", {
          error,
          socketId: socket.id,
          session: data.session_id,
        });

        if (!ended && socket.connected) {
          endOnce(
            "error",
            "Sorry, the AI service is temporarily unavailable. Please try again shortly.",
          );
        }
      } finally {
        clearTimeout(timeout);
        socket.off("disconnect", onDisconnect);
      }
    },
  );

  socket.on("disconnect", () => console.log("Disconnected:", socket.id));
});

httpServer.listen(8080, () => console.log("🚀 Server on port 8080"));
