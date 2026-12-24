import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import passport from "./config/passport";
import dotenv from "dotenv";

import { errorHandler } from "./middlewares";

// routes
import { userRouter } from "./routes/user.route";
import { organizationRouter } from "./routes/organization.route";
import { quizRouter } from "./routes/quiz.route";
import { blogRouter } from "./routes/blog.route";
import { extensionRouter } from "./routes/ex-user.route";
import { tipRouter } from "./routes/tip.route";
import { batchRouter } from "./routes/batch.route";
import { studentRouter } from "./routes/student.route";
import { analyticsRouter } from "./routes/analytics.route";
import { reportRouter } from "./routes/report.route";
import { urlCheckRouter } from "./routes/url-check.route";
import { trackingCodesRouter } from "./routes/tracking-codes.route";
import { activityRouter } from "./routes/activity.route";
import { chatRouter } from "./routes/chat.route";
import { adminRouter } from "./routes/admin.route";
import { knowledgeBaseRouter } from "./routes/knowledge-base.route";
import subscriptionRoutes from "./routes/subscription.routes";
import { paymentRouter } from "./routes/payment.route";
import { webhookHandler } from "./routes/webhook.routes";
import supervisorRoutes from "./routes/supervisor.routes";

dotenv.config();
console.log("✅ FRONTEND_URL:", process.env.FRONTEND_URL);

const app = express();

/**
 * =========================
 * WEBHOOK (must be raw body)
 * =========================
 */
app.post(
  "/api/webhook",
  express.raw({ type: "application/json" }),
  webhookHandler
);

/**
 * =========================
 * BODY PARSERS
 * =========================
 */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/**
 * =========================
 * CORS FIX (IMPORTANT)
 * =========================
 */

const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  process.env.FRONTEND_URL,
].filter(Boolean) as string[];



app.use(
  cors({
    origin: function (origin, callback) {
      // allow tools like Postman or server-to-server calls
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

/**
 * Handle preflight requests
 */
app.options("*", cors());

/**
 * =========================
 * PASSPORT
 * =========================
 */
app.use(passport.initialize());

/**
 * =========================
 * LOGGER
 * =========================
 */
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

/**
 * =========================
 * ROUTES
 * =========================
 */
app.use("/api/user", userRouter);
app.use("/api/organization", organizationRouter);
app.use("/api/blog", blogRouter);
app.use("/api/quiz", quizRouter);
app.use("/api/extension", extensionRouter);
app.use("/api/tips", tipRouter);
app.use("/api/batches", batchRouter);
app.use("/api/students", studentRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/reports", reportRouter);
app.use("/api/url-check", urlCheckRouter);
app.use("/api/tracking-codes", trackingCodesRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/activity", activityRouter);
app.use("/api/chat", chatRouter);
app.use("/api/admin", adminRouter);
app.use("/api/knowledge-base", knowledgeBaseRouter);
app.use("/api/organization/:organizationId/subscription", subscriptionRoutes);
app.use("/api/supervisors", supervisorRoutes);

/**
 * =========================
 * ERROR HANDLER
 * =========================
 */
app.use(errorHandler);

export default app;