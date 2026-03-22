import Comment from "../models/Comment.js";
import Project from "../models/Project.js";
import Issue from "../models/Issue.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import logActivity from "../utils/logActivity.js";

export const addComment = async (req, res) => {
  try {
    const { issueId } = req.params;
    const { text, mentions = [] } = req.body;

    if (!text) return res.status(400).json({ message: "Comment text required" });

    const issue = await Issue.findById(issueId);
    if (!issue) return res.status(404).json({ message: "Issue not found" });

    const project = await Project.findById(issue.project);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const userId = req.user._id.toString();
    const isOwner = project.owner.toString() === userId;
    const isMember = project.members.some(m => m.toString() === userId);
    if (!isOwner && !isMember) return res.status(403).json({ message: "Access Denied" });

    const comment = await Comment.create({
      text,
      issue: issueId,
      user: req.user._id,
      mentions,
    });

    await logActivity({
      userId: req.user._id,
      projectId: issue.project,
      issueId: issue._id,
      action: "Added a comment",
    });

    // ── Send notifications to mentioned users ──
    if (mentions.length > 0) {
      const io = req.app.get("io");
      for (const mentionedUserId of mentions) {
        if (mentionedUserId === userId) continue; // don't notify yourself
        try {
          const notification = await Notification.create({
            recipient: mentionedUserId,
            actor: req.user._id,
            type: "mention",
            message: `${req.user.name} mentioned you in a comment on "${issue.title}"`,
            project: issue.project,
            issue: issue._id,
          });
          const populated = await Notification.findById(notification._id)
            .populate("actor", "name email")
            .populate("project", "name");
          if (io) io.to(mentionedUserId).emit("notification", populated);
        } catch {}
      }
    }

    const populatedComment = await Comment.findById(comment._id)
      .populate("user", "name email avatar")
      .populate("mentions", "name email");

    const rootIo = req.app.get("io");
    if (rootIo) {
      rootIo.to(issueId).emit("newComment", populatedComment);
    }

    res.status(201).json(populatedComment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getCommentsByIssue = async (req, res) => {
  try {
    const { issueId } = req.params;
    const issue = await Issue.findById(issueId);
    if (!issue) return res.status(404).json({ message: "Issue not found" });

    const project = await Project.findById(issue.project);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const userId = req.user._id.toString();
    const isOwner = project.owner.toString() === userId;
    const isMember = project.members.some(m => m.toString() === userId);
    if (!isOwner && !isMember) return res.status(403).json({ message: "Access Denied" });

    const comments = await Comment.find({ issue: issueId })
      .populate("user", "name email avatar")
      .populate("mentions", "name email")
      .sort({ createdAt: 1 });

    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    const issue = await Issue.findById(comment.issue);
    if (!issue) return res.status(404).json({ message: "Issue not found" });

    const project = await Project.findById(issue.project);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const userId = req.user._id.toString();
    const isProjectOwner = project.owner.toString() === userId;
    const isCommentAuthor = comment.user.toString() === userId;
    if (!isProjectOwner && !isCommentAuthor) return res.status(403).json({ message: "Access Denied" });

    await Comment.findByIdAndDelete(commentId);
    
    const io = req.app.get("io");
    if (io) {
      io.to(issue._id.toString()).emit("deleteComment", commentId);
    }
    
    res.json({ message: "Comment deleted Successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};