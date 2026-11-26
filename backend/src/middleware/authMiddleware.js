import jwt from "jsonwebtoken";

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    throw new Error("JWT_SECRET is not configured in environment variables");
  }
  return secret;
}

export function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  let token = "";

  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7).trim();
  } else if (typeof req.headers["x-auth-token"] === "string") {
    token = req.headers["x-auth-token"].trim();
  }

  if (!token) {
    res.status(401).json({ error: "Unauthorized: Missing authentication token" });
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded || decoded.role !== "admin") {
      res.status(401).json({ error: "Unauthorized: Invalid token role" });
      return;
    }
    req.admin = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Unauthorized: Invalid or expired token" });
  }
}
