import express from "express";
import { getProjectActivities } from "../controllers/activityController.js";
import { protect } from "../middleware/authMiddleware.js";


const router = express.Router();

router.get("/:projectId", protect, getProjectActivities);

export default router;