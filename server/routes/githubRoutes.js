import express from "express";
import {
  redirectToGithub,
  githubOAuthCallback,
  connectRepo,
  disconnectRepo,
  handleGithubWebhook,
} from "../controllers/githubController.js";
import { protect } from "../middleware/authMiddleware.js";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

// ── Middleware to auth via query token (for browser redirects) ────────────────
const protectQuery = async (req, res, next) => {
  const token = req.query.token;
  if (!token) return res.status(401).json({ message: "Not authorized, no token" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ message: "User not found" });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

// ── OAuth flow ────────────────────────────────────────────────────────────────
router.get("/connect/:projectId", protectQuery, redirectToGithub);  // ✅ uses query token
router.get("/oauth/callback", githubOAuthCallback);
router.post("/repo/:projectId", protect, connectRepo);
router.delete("/repo/:projectId", protect, disconnectRepo);

// ── Webhook ───────────────────────────────────────────────────────────────────
router.post("/webhook", handleGithubWebhook);

export default router;