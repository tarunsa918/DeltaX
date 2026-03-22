import Project from "../models/Project.js";
import User from "../models/User.js";
import Issue from "../models/Issue.js";
import Comment from "../models/Comment.js";
import Team from "../models/Team.js";
import mongoose from "mongoose";
import logActivity from "../utils/logActivity.js";
import Notification from "../models/Notification.js";

export const createProject = async (req, res) => {
  console.log("req.user:",req.user);
  console.log('req.user._id:',req.user?._id);
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: "Project name required" });

    const project = await Project.create({
      name,
      description: description || "",
      owner: req.user._id,     // ✅ fixed
      members: [req.user._id], // ✅ fixed
    });

    await logActivity({ userId: req.user._id, projectId: project._id, action: `Created project "${project.name}"` });
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id }).populate("owner", "name email avatar");
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addMember = async (req, res) => {
  try {
    const { email } = req.body;
    const { projectId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(projectId)) return res.status(400).json({ message: "Invalid ID" });
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (project.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Only owner can add members" });
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });
    if (project.members.includes(user._id)) return res.status(400).json({ message: "User already a member" });
    project.members.push(user._id);
    await project.save();

    // ── Notify the added member ──
    try {
      const notification = await Notification.create({
        recipient: user._id,
        actor: req.user._id,
        type: "project_invite",
        message: `${req.user.name} added you to project "${project.name}"`,
        project: project._id,
      });
      const populated = await Notification.findById(notification._id).populate("actor", "name email").populate("project", "name");
      const io = req.app.get("io");
      if (io) io.to(user._id.toString()).emit("notification", populated);
    } catch (err) { console.error("Notification error (addMember):", err.message); }

    res.json({ message: "Member added successfully", project });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const removeMember = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { email } = req.body;
    if (!mongoose.Types.ObjectId.isValid(projectId)) return res.status(400).json({ message: "Invalid ID" });
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (project.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Only owner can remove members" });
    const userToRemove = await User.findOne({ email });
    if (!userToRemove) return res.status(404).json({ message: "User not found" });
    if (userToRemove._id.toString() === project.owner.toString()) return res.status(400).json({ message: "Owner can't be removed" });
    if (!project.members.includes(userToRemove._id)) return res.status(400).json({ message: "User is not a member" });
    project.members = project.members.filter(m => m.toString() !== userToRemove._id.toString());
    await project.save();
    res.json({ message: "Member removed successfully", project });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getSingleProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(projectId)) return res.status(400).json({ message: "Invalid ID" });
    const project = await Project.findById(projectId)
      .populate("owner", "name email avatar")
      .populate("members", "name email avatar")
      .populate({ path: "assignedTeam", populate: { path: "members.user", select: "name email avatar" } });
    if (!project) return res.status(404).json({ message: "Project not found" });
    const userId = req.user._id.toString();
    const isOwner = project.owner._id?.toString() === userId;
    const isMember = project.members.some(m => m._id.toString() === userId);
    if (!isOwner && !isMember) return res.status(403).json({ message: "Access denied" });
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(projectId)) return res.status(400).json({ message: "Invalid ID" });
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (project.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Only owner can delete project" });
    const issues = await Issue.find({ project: projectId });
    const issueIds = issues.map(i => i._id);
    await Comment.deleteMany({ issue: { $in: issueIds } });
    await Issue.deleteMany({ project: projectId });
    await Project.findByIdAndDelete(projectId);
    res.json({ message: "Project and related data deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const assignTeam = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { teamId } = req.body;
    if (!mongoose.Types.ObjectId.isValid(projectId)) return res.status(400).json({ message: "Invalid project ID" });
    if (!mongoose.Types.ObjectId.isValid(teamId)) return res.status(400).json({ message: "Invalid team ID" });
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (project.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Only owner can assign a team" });
    const team = await Team.findById(teamId).populate("members.user", "name email");
    if (!team) return res.status(404).json({ message: "Team not found" });
    if (project.assignedTeam) {
      const oldTeam = await Team.findById(project.assignedTeam);
      if (oldTeam) {
        const oldMemberIds = oldTeam.members.map(m => m.user?.toString()).filter(Boolean);
        project.members = project.members.filter(m => !oldMemberIds.includes(m.toString()));
      }
    }
    const teamMemberIds = team.members.map(m => m.user?._id ?? m.user).filter(Boolean);
    const existingIds = new Set(project.members.map(id => id.toString()));
    for (const uid of teamMemberIds) {
      if (!existingIds.has(uid.toString())) { project.members.push(uid); existingIds.add(uid.toString()); }
    }
    project.assignedTeam = teamId;
    await project.save();

    // ── Notify team members ──
    const io = req.app.get("io");
    if (io) {
      for (const m of team.members) {
        const uid = m.user?._id ?? m.user;
        if (!uid || uid.toString() === req.user._id.toString()) continue;
        try {
          const notification = await Notification.create({
            recipient: uid,
            actor: req.user._id,
            type: "team_assignment",
            message: `Your team "${team.name}" was assigned to project "${project.name}"`,
            project: project._id,
          });
          const populated = await Notification.findById(notification._id).populate("actor", "name email").populate("project", "name");
          io.to(uid.toString()).emit("notification", populated);
        } catch (err) {}
      }
    }

    const populatedTeam = await Team.findById(teamId).populate("members.user", "name email avatar");
    await logActivity({ userId: req.user._id, projectId: project._id, action: `Assigned team "${team.name}" to project "${project.name}"` });
    res.json({ message: "Team assigned successfully", team: populatedTeam });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const removeAssignedTeam = async (req, res) => {
  try {
    const { projectId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(projectId))
      return res.status(400).json({ message: "Invalid project ID" });

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (project.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Only owner can remove a team" });

    if (project.assignedTeam) {
      const team = await Team.findById(project.assignedTeam);

      if (team) {
        const teamMemberIds = team.members
          .map(m => (m.user?._id ?? m.user)?.toString())
          .filter(Boolean);

        const teamMemberSet = new Set(teamMemberIds);

        // ✅ Remove team members from project.members (keep owner always)
        project.members = project.members.filter(m => {
          const id = m.toString();
          if (id === project.owner.toString()) return true;
          return !teamMemberSet.has(id);
        });

        // ✅ THE FIX: Unassign team members from all issues in this project
        await Issue.updateMany(
          { project: projectId, assignedTo: { $in: teamMemberIds } },
          { $pull: { assignedTo: { $in: teamMemberIds.map(id => new mongoose.Types.ObjectId(id)) } } }
        );
      }
    }

    project.assignedTeam = null;
    await project.save();

    await logActivity({
      userId: req.user._id,
      projectId: project._id,
      action: `Removed assigned team from project "${project.name}"`,
    });

    res.json({ message: "Team removed from project" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};