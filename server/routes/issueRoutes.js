import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createIssue,
  deleteIssue,
  getIssuesByProject,
  getSingleIssue,
  updateIssue,
  assignMembers,summarizeIssue, chatWithIssue
} from "../controllers/issueController.js";

const router = express.Router();

router.post("/", protect, createIssue);
router.get("/project/:projectId", protect, getIssuesByProject);
router.get("/single/:issueId", protect, getSingleIssue);
router.put("/:issueId", protect, updateIssue);
router.delete("/:issueId", protect, deleteIssue);
router.put("/:issueId/assign", protect, assignMembers);
router.post("/:issueId/summarize", protect, summarizeIssue);
router.post("/:issueId/chat", protect, chatWithIssue);

export default router;