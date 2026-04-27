/**
 * ============================================================
 * app.js — Express Application Configuration
 * ============================================================
 * This file creates and configures the Express app.
 * It is separate from server.js so the app can be imported
 * in integration tests without binding to a real port.
 *
 * Responsibility chain:
 *   Security middleware → Body parsing → Routes → Error handling
 * ============================================================
 */

import express   from "express";
import cors      from "cors";
import helmet    from "helmet";         // Sets secure HTTP headers automatically
import rateLimit from "express-rate-limit";

// ── Route Modules ─────────────────────────────────────────────
import authRoutes     from "./routes/auth.routes.js";
import propertyRoutes from "./routes/property.routes.js";
import userRoutes     from "./routes/user.routes.js";
import bookingRoutes  from "./routes/booking.routes.js";
import mapRoutes      from "./routes/map.routes.js";

// ── Error Middleware ──────────────────────────────────────────
import errorHandler from "./middleware/error.middleware.js";

// ─────────────────────────────────────────────────────────────
const app = express();

// ══════════════════════════════════════════════════════════════
// 1. SECURITY MIDDLEWARE
//    These must come BEFORE routes so every request is protected.
// ══════════════════════════════════════════════════════════════

// Helmet sets ~14 HTTP response headers that protect against
// common attacks: XSS, clickjacking, MIME sniffing, etc.
app.use(helmet());

// ── CORS Configuration ────────────────────────────────────────
// Only allow requests from our own frontend origin.
// In production, set ALLOWED_ORIGIN in your .env file.
// Wildcards (*) are intentionally avoided.
const allowedOrigins = (process.env.ALLOWED_ORIGIN || "http://localhost:5173")
  .split(",")           // Support multiple origins as comma-separated list
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server requests (e.g. Postman, curl) in development
      if (!origin && process.env.NODE_ENV === "development") {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS policy: origin [${origin}] not allowed`));
      }
    },
    credentials: true,           // Allow cookies / Authorization headers
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ── Rate Limiting ─────────────────────────────────────────────
// Blocks brute-force and DoS attempts by limiting how many
// requests a single IP can make within a time window.
// A tighter limiter is applied to /auth routes specifically (in auth.routes.js).
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,                  // Max 200 requests per IP per window
  standardHeaders: true,     // Return rate-limit info in RateLimit-* headers
  legacyHeaders: false,
  message: {
    status: 429,
    message: "Too many requests — please try again later.",
  },
});

app.use(globalLimiter);

// ══════════════════════════════════════════════════════════════
// 2. BODY PARSING MIDDLEWARE
// ══════════════════════════════════════════════════════════════

// Parse incoming JSON request bodies.
// The size limit (10kb) blocks oversized payloads — a simple
// safeguard against certain DoS and injection attacks.
app.use(express.json({ limit: "10kb" }));

// Parse URL-encoded form data (needed for HTML form submissions).
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// ══════════════════════════════════════════════════════════════
// 3. HEALTH CHECK ENDPOINT
//    Used by load balancers, Docker, and monitoring tools to
//    verify the service is alive without hitting the DB.
// ══════════════════════════════════════════════════════════════
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV,
  });
});

// ══════════════════════════════════════════════════════════════
// 4. API ROUTES
//    All routes are versioned under /api/v1 so future versions
//    (/api/v2) can be introduced without breaking existing clients.
// ══════════════════════════════════════════════════════════════
const API = "/api/v1";

app.use(`${API}/auth`,       authRoutes);       // Register, Login, Logout
app.use(`${API}/properties`, propertyRoutes);   // CRUD for listings
app.use(`${API}/users`,      userRoutes);       // Profile management
app.use(`${API}/bookings`,   bookingRoutes);    // Visit requests & reservations
app.use(`${API}/map`,        mapRoutes);        // Geo-queries & map data

// ══════════════════════════════════════════════════════════════
// 5. 404 — UNKNOWN ROUTE HANDLER
//    Must come AFTER all valid routes.
//    Returns JSON (not HTML) so API clients get a machine-readable error.
// ══════════════════════════════════════════════════════════════
app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: `Route [${req.method}] ${req.originalUrl} not found.`,
  });
});

// ══════════════════════════════════════════════════════════════
// 6. GLOBAL ERROR HANDLER
//    Must be the LAST middleware registered (4 parameters).
//    Catches errors forwarded with next(error) from any route/middleware.
// ══════════════════════════════════════════════════════════════
app.use(errorHandler);

export default app;
