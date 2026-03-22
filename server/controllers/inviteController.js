import TeamInvite from "../models/TeamInvite.js";
import Team from "../models/Team.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { sendInviteEmail } from "../utils/emailService.js";
import { generateInviteCode, generateToken, getExpiry } from "../utils/generateCode.js";

// ─────────────────────────────────────────────
// TEAM INVITES
// ─────────────────────────────────────────────

// POST /api/invite/teams/:id/invite-email
export const inviteToTeamByEmail = async (req, res) => {
  try {
    const { email } = req.body;
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: "Team not found" });

    // Check if already a member
    const existingUser = await User.findOne({ email });
    if (existingUser && team.members.some(m => m.user && m.user.equals(existingUser._id))) {
      return res.status(400).json({ message: "User is already a team member" });
    }

    // If invite already exists → refresh token and resend
    const token = generateToken();
    const existing = await TeamInvite.findOne({ teamId: team._id, invitedEmail: email });
    let invite;
    if (existing) {
      existing.token = token;
      existing.status = "pending";
      existing.expiresAt = getExpiry(7);
      existing.invitedBy = req.user._id;
      if (existingUser) existing.invitedUser = existingUser._id;
      invite = await existing.save();
    } else {
      invite = await TeamInvite.create({
        teamId:       team._id,
        invitedEmail: email,
        invitedBy:    req.user._id,
        // ── store the userId so they see it in-app ──
        invitedUser:  existingUser?._id ?? null,
        token,
        expiresAt: getExpiry(7),
      });
    }

    // ── Send in-app notification if the user exists on the platform ──
    if (existingUser) {
      const inviter = await User.findById(req.user._id).select("name");
      await Notification.create({
        recipient: existingUser._id,   // ← correct field name
        actor:     req.user._id,
        message:   `${inviter.name} invited you to join "${team.name}"`,
      });

      // Emit socket notification in real-time
      const io = req.app.get("io");
      if (io) {
        io.to(existingUser._id.toString()).emit("notification", {
          type:      "team_invite",
          message:   `${inviter.name} invited you to join "${team.name}"`,
          actor:     { _id: req.user._id, name: inviter.name },
          inviteId:  invite._id,
          teamId:    team._id,
          teamName:  team.name,
          token:     invite.token,
          createdAt: new Date(),
        });
      }
    }

    // ── Always send the email too ──
    const inviter = await User.findById(req.user._id);
    await sendInviteEmail({
      to:          email,
      inviterName: inviter.name,
      teamName:    team.name,
      token,
      type:        "team",
    });

    res.status(200).json({ message: "Invite sent successfully", invite });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/invite/my-invites
// Returns all pending team invites for the logged-in user
export const getMyInvites = async (req, res) => {
  try {
    const invites = await TeamInvite.find({
      invitedUser: req.user._id,
      status:      "pending",
      expiresAt:   { $gt: new Date() },
    })
      .populate("teamId",    "name description members")
      .populate("invitedBy", "name email avatarColor")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json(invites);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/teams/invite/accept/:token  (existing — enhanced with admin notify)
export const acceptTeamInvite = async (req, res) => {
  try {
    const invite = await TeamInvite.findOne({ token: req.params.token });
    if (!invite)                        return res.status(404).json({ message: "Invalid invite link" });
    if (invite.status !== "pending")    return res.status(400).json({ message: "Invite already used" });
    if (invite.expiresAt < new Date())  return res.status(400).json({ message: "Invite has expired" });

    const user = await User.findOne({ email: invite.invitedEmail });
    if (!user) return res.status(404).json({ message: "Please register first before accepting the invite" });

    const team = await Team.findById(invite.teamId);
    const alreadyMember = team.members.some(m => m.user && m.user.equals(user._id));
    if (!alreadyMember) {
      team.members.push({ user: user._id, role: "member" });
      await team.save();
    }

    invite.status = "accepted";
    await invite.save();

    // ── Notify all team admins ──
    const admins = team.members.filter(m => m.role === "admin").map(m => m.user);
    await Promise.all(admins.map(adminId =>
      Notification.create({
        recipient: adminId,            // ← correct field name
        actor:     user._id,
        message:   `${user.name} accepted the invite and joined "${team.name}"`,
      })
    ));

    const io = req.app.get("io");
    if (io) {
      admins.forEach(adminId => {
        io.to(adminId.toString()).emit("notification", {
          type:    "member_joined",
          message: `${user.name} accepted the invite and joined "${team.name}"`,
          actor:   { _id: user._id, name: user.name },
          meta:    { teamId: team._id, teamName: team.name },
          createdAt: new Date(),
        });
      });
    }

    res.status(200).json({ message: "You have joined the team!", team });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/invite/teams/:inviteId/decline
export const declineTeamInvite = async (req, res) => {
  try {
    const invite = await TeamInvite.findById(req.params.inviteId);
    if (!invite) return res.status(404).json({ message: "Invite not found" });

    // Make sure this invite belongs to the requesting user
    if (!invite.invitedUser || !invite.invitedUser.equals(req.user._id)) {
      return res.status(403).json({ message: "Not authorized" });
    }

    invite.status = "declined";
    await invite.save();

    res.status(200).json({ message: "Invite declined" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// PROJECT INVITES  (unchanged)
// ─────────────────────────────────────────────

export const generateProjectInvite = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    project.inviteCode        = generateInviteCode();
    project.inviteToken       = generateToken();
    project.inviteLinkEnabled = true;
    project.inviteExpiry      = getExpiry(7);
    await project.save();

    const inviteLink = `${process.env.CLIENT_URL}/invite/project/accept/${project.inviteToken}`;
    res.status(200).json({ message: "Invite generated", inviteCode: project.inviteCode, inviteLink, expiresAt: project.inviteExpiry });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const joinProjectByCode = async (req, res) => {
  try {
    const { code } = req.body;
    const project = await Project.findOne({ inviteCode: code, inviteLinkEnabled: true });
    if (!project) return res.status(404).json({ message: "Invalid or disabled invite code" });
    if (project.inviteExpiry < new Date()) return res.status(400).json({ message: "Invite code has expired" });
    if (project.members.includes(req.user._id)) return res.status(400).json({ message: "You are already a member" });

    project.members.push(req.user._id);
    await project.save();
    res.status(200).json({ message: "Joined project successfully!", project });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const joinProjectByLink = async (req, res) => {
  try {
    const project = await Project.findOne({ inviteToken: req.params.token, inviteLinkEnabled: true });
    if (!project) return res.status(404).json({ message: "Invalid or disabled invite link" });
    if (project.inviteExpiry < new Date()) return res.status(400).json({ message: "Invite link has expired" });
    if (project.members.includes(req.user._id)) return res.status(400).json({ message: "You are already a member" });

    project.members.push(req.user._id);
    await project.save();
    res.status(200).json({ message: "Joined project successfully!", project });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const toggleProjectInviteLink = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    project.inviteLinkEnabled = !project.inviteLinkEnabled;
    await project.save();
    res.status(200).json({ message: `Invite link ${project.inviteLinkEnabled ? "enabled" : "disabled"}`, inviteLinkEnabled: project.inviteLinkEnabled });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};