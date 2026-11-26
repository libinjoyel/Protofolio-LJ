import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import profileRoutes from "./routes/profileRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import infoRoutes from "./routes/infoRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { initDatabase } from "./db/initDb.js";
import { query } from "./db/pool.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
for (const envPath of [
  path.resolve(__dirname, "../.env.local"),
  path.resolve(__dirname, "../.env"),
  path.resolve(__dirname, "../../.env.local"),
  path.resolve(__dirname, "../../.env"),
]) {
  dotenv.config({ path: envPath });
}

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.length === 0) {
        callback(null, true);
        return;
      }
      const normalized = origin.replace(/\/+$/, "");
      if (allowedOrigins.includes(normalized)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-auth-token"],
  })
);
app.use(express.json({ limit: "10mb" }));

// Root endpoint (useful for Render default health checks)
app.get("/", (_req, res) => {
  res.json({ status: "ok", service: "Portfolio API" });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/info", infoRoutes);
app.use("/api/contact", contactRoutes);

// Health check endpoint
app.get("/api/health", async (_req, res) => {
  try {
    await query("SELECT 1");
    res.json({
      status: "ok",
      message: "Portfolio API is online",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check database error:", error);
    res.status(500).json({
      status: "error",
      message: "Portfolio API is running, but database connection failed",
      database: "disconnected",
      timestamp: new Date().toISOString(),
    });
  }
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`Portfolio API server running on port ${PORT} (Neon PostgreSQL connected)`);
    });
  } catch (error) {
    console.error(
      "Failed to start Portfolio API server:",
      error instanceof Error ? error.message : error
    );
    process.exit(1);
  }
}

startServer();
