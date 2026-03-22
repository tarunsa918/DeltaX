import Team from "../models/Team.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

// ─────────────────────────────────────────────
// POST /api/teams/create
// Create a new team
// ─────────────────────────────────────────────
export const createTeam = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: "Team name is required" });

    const team = await Team.create({
      name,
      description,
      createdBy: req.user._id,
      members: [{ user: req.user._id, role: "admin" }], // creator is admin
    });

    res.status(201).json({ message: "Team created successfully", team });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /api/teams
// Get all teams the logged-in user belongs to
// ─────────────────────────────────────────────
export const getMyTeams = async (req, res) => {
  try {
    const teams = await Team.find({ "members.user": req.user._id })
      .populate("members.user", "name email")
      .populate("projects", "name");

    res.status(200).json(teams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /api/teams/:id
// Get a single team by ID
// ─────────────────────────────────────────────
export const getTeamById = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate("members.user", "name email")
      .populate("projects", "name description")
      .populate("createdBy", "name email");

    if (!team) return res.status(404).json({ message: "Team not found" });

    // Only members can view — safely check with null guard
    const isMember = team.members.some((m) => m.user && m.user._id && m.user._id.equals(req.user._id));
    if (!isMember) return res.status(403).json({ message: "Access denied" });

    res.status(200).json(team);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// PUT /api/teams/:id
// Update team name or description (admin only)
// ─────────────────────────────────────────────
export const updateTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: "Team not found" });

    const isAdmin = team.members.some(
      (m) => m.user && m.user.equals(req.user._id) && m.role === "admin"
    );
    if (!isAdmin) return res.status(403).json({ message: "Only admins can update the team" });

    const { name, description } = req.body;
    if (name) team.name = name;
    if (description) team.description = description;
    await team.save();

    res.status(200).json({ message: "Team updated", team });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// DELETE /api/teams/:id
// Delete a team (admin only)
// ─────────────────────────────────────────────
export const deleteTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: "Team not found" });

    const isAdmin = team.members.some(
      (m) => m.user && m.user.equals(req.user._id) && m.role === "admin"
    );
    if (!isAdmin) return res.status(403).json({ message: "Only admins can delete the team" });

    await team.deleteOne();
    res.status(200).json({ message: "Team deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// DELETE /api/teams/:id/members/:userId
// Remove a member (admin only, or self-leave)
// ─────────────────────────────────────────────
export const removeMember = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: "Team not found" });

    const isAdmin = team.members.some(
      (m) => m.user && m.user.equals(req.user._id) && m.role === "admin"
    );
    const isSelf = req.user._id.toString() === req.params.userId;
    if (!isAdmin && !isSelf)
      return res.status(403).json({ message: "Not authorized to remove this member" });
    team.members = team.members.filter((m) => m.user && !m.user.equals(req.params.userId));
    await team.save();

    res.status(200).json({ message: "Member removed", team });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// PUT /api/teams/:id/members/:userId/role
// Change a member's role (admin only)
// ─────────────────────────────────────────────
export const changeMemberRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!["admin", "member"].includes(role))
      return res.status(400).json({ message: "Role must be admin or member" });

    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: "Team not found" });

    const isAdmin = team.members.some(
      (m) => m.user && m.user.equals(req.user._id) && m.role === "admin"
    );
    if (!isAdmin) return res.status(403).json({ message: "Only admins can change roles" });

    const member = team.members.find((m) => m.user && m.user.equals(req.params.userId));
    if (!member) return res.status(404).json({ message: "Member not found in team" });

    member.role = role;
    await team.save();

    res.status(200).json({ message: "Role updated", team });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// ─────────────────────────────────────────────
// POST /api/teams/:id/members
// Add an existing user directly to a team (admin only)
// Body: { userId }
// ─────────────────────────────────────────────
export const addMemberToTeam = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: "userId is required" });

    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: "Team not found" });

    // Only admins can add members
    const isAdmin = team.members.some(
      (m) => m.user && m.user.equals(req.user._id) && m.role === "admin"
    );
    if (!isAdmin) return res.status(403).json({ message: "Only admins can add members" });

    // Check user exists
    const userToAdd = await User.findById(userId).select("name email");
    if (!userToAdd) return res.status(404).json({ message: "User not found" });

    // Check not already a member
    const alreadyMember = team.members.some(
      (m) => m.user && m.user.equals(userId)
    );
    if (alreadyMember) return res.status(400).json({ message: `${userToAdd.name} is already a member` });

    team.members.push({ user: userId, role: "member" });
    await team.save();

    // ── Notify the added user ──
    try {
      const io = req.app.get("io");
      const notification = await Notification.create({
        recipient: userId,
        actor: req.user._id,
        type: "team_invite",
        message: `${req.user.name} added you to team "${team.name}"`,
      });
      const populated = await Notification.findById(notification._id).populate("actor", "name email");
      if (io) io.to(userId.toString()).emit("notification", populated);
    } catch (err) {}

    res.status(200).json({ message: `${userToAdd.name} added to team` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};