import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../middleware/authMiddleware.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendEnvPath = path.resolve(__dirname, "../../.env");

function getAdminPassword() {
  if (fs.existsSync(backendEnvPath)) {
    const parsed = dotenv.parse(fs.readFileSync(backendEnvPath, "utf8"));
    if (parsed.ADMIN_PASSWORD?.trim()) {
      return parsed.ADMIN_PASSWORD.trim();
    }
  }
  return process.env.ADMIN_PASSWORD?.trim() || "";
}

function secureCompare(a, b) {
  const hashA = crypto.createHash("sha256").update(String(a)).digest();
  const hashB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export const loginAdmin = (req, res) => {
  try {
    const { password } = req.body || {};
    if (!password || typeof password !== "string") {
      res.status(400).json({ error: "Password is required" });
      return;
    }

    const expectedPassword = getAdminPassword();
    if (!expectedPassword) {
      res.status(500).json({ error: "ADMIN_PASSWORD is not configured on the server" });
      return;
    }

    if (!secureCompare(password.trim(), expectedPassword)) {
      res.status(401).json({ error: "Invalid password" });
      return;
    }

    const token = jwt.sign({ role: "admin" }, getJwtSecret(), { expiresIn: "7d" });
    res.json({
      message: "Admin login successful",
      token,
    });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ error: "Authentication failed" });
  }
};

export const verifyAdmin = (_req, res) => {
  res.json({ authenticated: true });
};
