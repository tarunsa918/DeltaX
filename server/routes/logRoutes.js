// server/routes/logRoutes.js
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminOnly.js";
import {
  getLogs,
  deleteLogs,
  getUsers,

} from "../controllers/logController.js";

const router = express.Router();

// 🔒 Admin only routes
router.get("/admin/logs", protect, adminOnly, getLogs);
router.delete("/admin/logs", protect, adminOnly, deleteLogs);
router.get("/admin/users", protect, adminOnly, getUsers);

// 📝 Track a visit (any logged-in user)
router.post("/logs/track", protect);

export default router;