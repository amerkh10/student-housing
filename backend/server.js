/**
 * ============================================================
 * server.js — Entry Point for Student Housing Platform API
 * ============================================================
 * This file boots the Express HTTP server.
 * It is intentionally kept thin: its only jobs are to:
 *   1. Load environment variables
 *   2. Connect to the database
 *   3. Start listening on a port
 *
 * All app-level logic (middleware, routes) lives in app.js,
 * which keeps this file clean and makes testing easier
 * (you can import app.js in tests without starting a server).
 * ============================================================
 */

// ── Environment Variables ────────────────────────────────────
// Must be the VERY FIRST thing that runs so every subsequent
// module can safely read from process.env.
import "dotenv/config";

// ── Internal Modules ─────────────────────────────────────────
import app from "./app.js";               // Express application instance
import connectDB from "./config/db.js";   // MongoDB connection helper

// ── Port Configuration ───────────────────────────────────────
// We read the port from the environment so it can be changed
// without touching source code (12-factor app principle).
// Fallback to 5000 for local development.
const PORT = process.env.PORT || 5000;

// ── Bootstrap Function ───────────────────────────────────────
// Wrapping startup in an async function lets us await the DB
// connection before accepting traffic — preventing requests
// from hitting the app before the DB is ready.
const startServer = async () => {
  try {
    // 1. Establish database connection first.
    //    connectDB() throws on failure, which is caught below.
    await connectDB();

    // 2. Only start listening after a successful DB connection.
    const server = app.listen(PORT, () => {
      console.log(`✅ Server running in [${process.env.NODE_ENV}] mode on port ${PORT}`);
    });

    // ── Graceful Shutdown ──────────────────────────────────────
    // On SIGTERM (e.g. from Docker / Heroku / PM2), stop accepting
    // new connections and finish in-flight requests before exiting.
    // This avoids dropped requests during deployments.
    const shutdown = (signal) => {
      console.log(`\n⚠️  ${signal} received. Shutting down gracefully…`);
      server.close(() => {
        console.log("🔌 HTTP server closed.");
        process.exit(0);
      });

      // Force-exit if server hasn't closed within 10 seconds
      setTimeout(() => {
        console.error("❌ Forced shutdown after timeout.");
        process.exit(1);
      }, 10_000);
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT",  () => shutdown("SIGINT"));   // Ctrl+C in dev

  } catch (error) {
    // If the DB connection fails, log and exit immediately.
    // Running without a DB would cause every request to fail anyway.
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

// ── Unhandled Rejection Safety Net ───────────────────────────
// Catches any promise rejection that wasn't handled with .catch()
// or try/catch — e.g. a forgotten await in a route handler.
// Without this, Node.js would silently swallow the error.
process.on("unhandledRejection", (reason) => {
  console.error("❌ Unhandled Promise Rejection:", reason);
  // Exit so the process manager (PM2, Docker, etc.) can restart cleanly.
  process.exit(1);
});

// ── Uncaught Exception Safety Net ────────────────────────────
// Catches synchronous errors that bubble all the way to the top
// (e.g. a typo that throws a ReferenceError at runtime).
process.on("uncaughtException", (error) => {
  console.error("❌ Uncaught Exception:", error.message);
  process.exit(1);
});

// ── Start ─────────────────────────────────────────────────────
startServer();
