import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  inviteToTeamByEmail,
  acceptTeamInvite,
  generateProjectInvite,
  joinProjectByCode,
  joinProjectByLink,
  toggleProjectInviteLink,
  getMyInvites, declineTeamInvite 
} from "../controllers/inviteController.js";

const router = express.Router();


// add these two routes:
router.get("/my-invites", protect, getMyInvites);
router.post("/teams/:inviteId/decline", protect, declineTeamInvite);

// ── Team Invite Routes ──
router.post("/teams/:id/invite-email", protect, inviteToTeamByEmail);
router.get("/teams/invite/accept/:token", acceptTeamInvite); // no auth — user may not be logged in yet

// ── Project Invite Routes ──
router.post("/projects/:id/generate-invite", protect, generateProjectInvite);
router.post("/projects/join/code", protect, joinProjectByCode);
router.get("/projects/join/link/:token", protect, joinProjectByLink);
router.post("/projects/:id/toggle-invite", protect, toggleProjectInviteLink);

export default router;