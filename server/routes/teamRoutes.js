import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createTeam,
  getMyTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
  removeMember,
  changeMemberRole,
} from "../controllers/teamController.js";

const router = express.Router();

router.post("/create", protect, createTeam);           // Create team
router.get("/", protect, getMyTeams);                  // Get my teams
router.get("/:id", protect, getTeamById);              // Get single team
router.put("/:id", protect, updateTeam);               // Update team
router.delete("/:id", protect, deleteTeam);            // Delete team
router.delete("/:id/members/:userId", protect, removeMember);         // Remove member
router.put("/:id/members/:userId/role", protect, changeMemberRole);   // Change role

export default router;