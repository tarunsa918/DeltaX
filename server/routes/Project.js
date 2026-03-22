import express from "express";

import {
  createProject,
  getProjects,
  getSingleProject,
  deleteProject,
  addMember,
  removeMember,
  assignTeam,
  removeAssignedTeam,
} from "../controllers/ProjectController.js";

const router = express.Router();

router.post("/", createProject);
router.get("/", getProjects);
router.get("/:projectId", getSingleProject);
router.delete("/:projectId", deleteProject);
router.post("/:projectId/add-member", addMember);
router.post("/:projectId/remove-member", removeMember);

// ── Team assignment ───────────────────────────────────────────────────────────
router.post("/:projectId/assign-team", assignTeam);
router.delete("/:projectId/assign-team", removeAssignedTeam);

export default router;