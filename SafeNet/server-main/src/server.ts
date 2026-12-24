import http from "http";
import dotenv from "dotenv";
import app from "./app";
import config from "./config/config";
import { initSocket } from "./socket";

dotenv.config();

/**
 * Create HTTP server from Express app
 */
const httpServer = http.createServer(app);

/**
 * Initialize Socket.IO (if you are using it)
 */
initSocket(httpServer);

/**
 * Start server
 */
const startServer = async () => {
  try {
    const PORT = config.port || process.env.PORT || 5000;

    httpServer.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 API Base: http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  }
};

startServer();

/**
 * Handle unexpected errors
 */
process.on("uncaughtException", (err) => {
  console.error("🔥 Uncaught Exception:", err);
  process.exit(1);
});

process.on("unhandledRejection", (err) => {
  console.error("🔥 Unhandled Rejection:", err);
  process.exit(1);
});