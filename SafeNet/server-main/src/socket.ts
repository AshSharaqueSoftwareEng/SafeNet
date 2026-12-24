/* eslint-disable @typescript-eslint/no-explicit-any */
import { Server as HttpServer } from "http";
import { Server as SocketServer, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import config from "./config/config";
import { db } from "./db";
import {
  chatMessages,
  supervisors,
  usersTable,
  batchSupervisors,
  organizations,
} from "./db/schema";
import { eq, and } from "drizzle-orm";

export let io: SocketServer;

interface AuthPayload {
  id: string | number;
  email: string;
  effectiveRole: string;
  orgId?: string;
  supervisorProfileId?: string;
}

/**
 * =========================
 * ALLOWED ORIGINS (FIX)
 * =========================
 */
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://10.170.135.226:3000",
];

/**
 * Room helpers
 */
const dmRoom = (supervisorId: string, studentId: number) =>
  `chat:${supervisorId}:${studentId}`;

const broadcastRoom = (orgId: string) =>
  `broadcast:${orgId}`;

/**
 * =========================
 * INIT SOCKET
 * =========================
 */
export function initSocket(httpServer: HttpServer) {
  io = new SocketServer(httpServer, {
    cors: {
      origin: (origin, callback) => {
        // allow server-to-server / postman
        if (!origin) return callback(null, true);

        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        return callback(new Error("Socket CORS blocked: " + origin));
      },
      credentials: true,
      methods: ["GET", "POST"],
    },
  });

  /**
   * =========================
   * AUTH MIDDLEWARE
   * =========================
   */
  io.use((socket: Socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.cookie
        ?.split(";")
        .find((c) => c.trim().startsWith("token="))
        ?.split("=")[1];

    if (!token) return next(new Error("No token"));

    try {
      const payload = jwt.verify(token, config.JWT_SECRET!) as AuthPayload;
      (socket as any).user = payload;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  /**
   * =========================
   * CONNECTION
   * =========================
   */
  io.on("connection", async (socket: Socket) => {
    const user = (socket as any).user as AuthPayload;

    const userId = Number(user.id);

    /**
     * =========================
     * JOIN ROOMS
     * =========================
     */

    if (user.effectiveRole === "supervisor") {
      const supId = user.supervisorProfileId;

      if (supId) {
        const assignments = await db
          .select({ batchId: batchSupervisors.batchId })
          .from(batchSupervisors)
          .where(eq(batchSupervisors.supervisorId, supId));

        for (const { batchId } of assignments) {
          const students = await db
            .select({ user_id: usersTable.user_id })
            .from(usersTable)
            .where(eq(usersTable.batchId, batchId));

          for (const s of students) {
            socket.join(dmRoom(supId, s.user_id));
          }
        }
      }

      if (user.orgId) {
        socket.join(broadcastRoom(user.orgId));
      }
    }

    if (
      user.effectiveRole === "student" ||
      user.effectiveRole === "org_student"
    ) {
      const studentRow = await db.query.usersTable.findFirst({
        where: eq(usersTable.user_id, userId),
      });

      if (studentRow?.batchId) {
        const supAssignments = await db
          .select({ supervisorId: batchSupervisors.supervisorId })
          .from(batchSupervisors)
          .where(eq(batchSupervisors.batchId, studentRow.batchId));

        for (const { supervisorId } of supAssignments) {
          socket.join(dmRoom(supervisorId, userId));
        }
      }

      if (studentRow?.organizationId) {
        socket.join(broadcastRoom(studentRow.organizationId));
      }
    }

    if (user.effectiveRole === "organization" && user.orgId) {
      socket.join(broadcastRoom(user.orgId));
    }

    /**
     * =========================
     * DM SEND
     * =========================
     */
    socket.on(
      "dm:send",
      async (payload: {
        supervisorId: string;
        studentId: number;
        content: string;
      }) => {
        const { supervisorId, studentId, content } = payload;

        if (!content?.trim()) return;

        const isSupervisor =
          user.effectiveRole === "supervisor" &&
          user.supervisorProfileId === supervisorId;

        const isStudent =
          (user.effectiveRole === "student" ||
            user.effectiveRole === "org_student") &&
          userId === Number(studentId);

        if (!isSupervisor && !isStudent) return;

        const supRow = await db.query.supervisors.findFirst({
          where: eq(supervisors.id, supervisorId),
        });

        const stuRow = await db.query.usersTable.findFirst({
          where: eq(usersTable.user_id, studentId),
        });

        if (!supRow || !stuRow) return;

        const senderName = isSupervisor
          ? `${supRow.firstName} ${supRow.lastName}`
          : `${stuRow.firstName} ${stuRow.lastName}`;

        const [msg] = await db
          .insert(chatMessages)
          .values({
            orgId: supRow.orgId,
            roomType: "supervisor_student",
            supervisorId,
            studentId,
            senderType: user.effectiveRole,
            senderId: String(userId),
            senderName,
            content: content.trim(),
          })
          .returning();

        io.to(dmRoom(supervisorId, studentId)).emit("dm:message", msg);
      }
    );

    /**
     * =========================
     * BROADCAST
     * =========================
     */
    socket.on("broadcast:send", async (payload: { content: string }) => {
      if (user.effectiveRole !== "organization" || !user.orgId) return;
      if (!payload.content?.trim()) return;

      const org = await db.query.organizations.findFirst({
        where: eq(organizations.id, user.orgId),
      });

      const senderName = org?.organizationName ?? "Organisation";

      const [msg] = await db
        .insert(chatMessages)
        .values({
          orgId: user.orgId,
          roomType: "org_broadcast",
          senderType: "organization",
          senderId: String(userId),
          senderName,
          content: payload.content.trim(),
        })
        .returning();

      io.to(broadcastRoom(user.orgId)).emit("broadcast:message", msg);
    });

    socket.on("disconnect", () => {});
  });
}