import Issue from "../models/Issue.js";
import logActivity from "../utils/logActivity.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import { sendIssueAssignmentEmail } from "../utils/emailService.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import Notification from "../models/Notification.js";
export const createIssue = async (req, res) => {
  try {
    // ✅ added `type` here
    const { title, description, priority, type, projectId, assignedTo, dueDate } = req.body;
    if (!title || !projectId) return res.status(400).json({ message: "Title and projectId are required" });

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const userId = req.user._id.toString();
    const isOwner  = project.owner.toString() === userId;
    const isMember = project.members.some(m => m.toString() === userId);
    if (!isOwner && !isMember) return res.status(403).json({ message: "You are not part of this project" });

    const issue = await Issue.create({
      title,
      description,
      priority,
      type: type || "Bug", // ✅ default to Bug if not provided
      project: projectId,
      assignedTo: Array.isArray(assignedTo) ? assignedTo : [],
      createdBy: req.user._id,
      dueDate: dueDate ? new Date(dueDate) : null,
    });

    await logActivity({ userId: req.user._id, project: projectId, issueId: issue._id, action: `Created issue "${issue.title}"` });

    if (Array.isArray(assignedTo) && assignedTo.length > 0) {
      // ── Send Notifications ──
      const io = req.app.get("io");
      for (const uid of assignedTo) {
        if (uid.toString() === req.user._id.toString()) continue;
        try {
          const notification = await Notification.create({
            recipient: uid,
            actor: req.user._id,
            type: "issue_assignment",
            message: `${req.user.name} assigned you to issue "${issue.title}"`,
            project: projectId,
            issue: issue._id,
          });
          const populated = await Notification.findById(notification._id).populate("actor", "name email").populate("project", "name").populate("issue", "title");
          if (io) io.to(uid.toString()).emit("notification", populated);
        } catch (err) {}
      }

      try {
        const assigneeUsers = await User.find({ _id: { $in: assignedTo } }).select("name email");
        await sendIssueAssignmentEmail({
          assignees: assigneeUsers.map(u => ({ name: u.name, email: u.email })),
          issueTitle: issue.title,
          issueDescription: issue.description || "",
          projectName: project.name,
          priority: issue.priority,
          status: issue.status,
          issueId: issue._id.toString(),
          assignerName: req.user.name,
        });
      } catch (emailErr) {
        console.error("Assignment email error (createIssue):", emailErr.message);
      }
    }

    res.status(201).json(issue);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const getIssuesByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { status, priority, type } = req.query; // ✅ added type to query filters

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const userId = req.user._id.toString();
    const isOwner  = project.owner.toString() === userId;
    const isMember = project.members.some(m => m.toString() === userId);
    if (!isOwner && !isMember) return res.status(403).json({ message: "Access Denied" });

    const filter = { project: projectId };
    if (status)   filter.status   = status;
    if (priority) filter.priority = priority;
    if (type)     filter.type     = type; // ✅

    const issues = await Issue.find(filter)
      .populate("assignedTo", "name email avatar")
      .populate("createdBy", "name email avatar")
      .sort({ createdAt: -1 });

    res.json(issues);
  } catch (err) { return res.status(500).json({ message: err.message }); }
};

export const updateIssue = async (req, res) => {
  try {
    const { status, priority, type, dueDate } = req.body; // ✅ added type
    const { issueId } = req.params;

    const issue = await Issue.findById(issueId);
    if (!issue) return res.status(404).json({ message: "Issue not found" });

    const project = await Project.findById(issue.project);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const userId = req.user._id.toString();
    const isOwner  = project.owner.toString() === userId;
    const isMember = project.members.some(m => m.toString() === userId);
    if (!isOwner && !isMember) return res.status(403).json({ message: "Access Denied" });

    if (status)                issue.status   = status;
    if (priority)              issue.priority = priority;
    if (type)                  issue.type     = type; // ✅
    if (dueDate !== undefined) issue.dueDate  = dueDate ? new Date(dueDate) : null;

    await issue.save();

    const updated = await Issue.findById(issue._id)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");
    res.json(updated);
  } catch (err) { return res.status(500).json({ message: err.message }); }
};

export const deleteIssue = async (req, res) => {
  try {
    const { issueId } = req.params;
    const issue = await Issue.findById(issueId);
    if (!issue) return res.status(404).json({ message: "Issue not found" });

    const project = await Project.findById(issue.project);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const userId = req.user._id.toString();
    if (project.owner.toString() !== userId && issue.createdBy.toString() !== userId)
      return res.status(403).json({ message: "Access Denied" });

    await Issue.findByIdAndDelete(issueId);
    res.json({ message: "Issue deleted successfully" });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const getSingleIssue = async (req, res) => {
  try {
    const { issueId } = req.params;
    const issue = await Issue.findById(issueId)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    if (!issue) return res.status(404).json({ message: "Issue not found" });

    const project = await Project.findById(issue.project);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const userId = req.user._id.toString();
    const isOwner  = project.owner.toString() === userId;
    const isMember = project.members.some(m => m.toString() === userId);
    if (!isOwner && !isMember) return res.status(403).json({ message: "Access Denied" });

    res.json(issue);
  } catch (err) { return res.status(500).json({ message: err.message }); }
};

export const assignMembers = async (req, res) => {
  try {
    const { issueId } = req.params;
    const { userIds } = req.body;

    if (!Array.isArray(userIds))
      return res.status(400).json({ message: "userIds must be an array" });

    const issue = await Issue.findById(issueId);
    if (!issue) return res.status(404).json({ message: "Issue not found" });

    const project = await Project.findById(issue.project);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (project.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Only the project owner can assign members" });

    const memberIds = project.members.map(m => m.toString());
    const invalid = userIds.filter(uid => !memberIds.includes(uid.toString()));
    if (invalid.length > 0)
      return res.status(400).json({ message: "Some users are not members of this project" });

    const previouslyAssigned = issue.assignedTo.map(id => id.toString());
    const newlyAssignedIds = userIds.filter(uid => !previouslyAssigned.includes(uid.toString()));

    issue.assignedTo = userIds;
    await issue.save();

    const updated = await Issue.findById(issueId)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    await logActivity({
      userId: req.user._id,
      projectId: issue.project,
      issueId: issue._id,
      action: `Assigned ${userIds.length} member(s) to issue "${issue.title}"`,
    });

    if (newlyAssignedIds.length > 0) {
      // ── Send Notifications ──
      const io = req.app.get("io");
      for (const uid of newlyAssignedIds) {
        if (uid.toString() === req.user._id.toString()) continue;
        try {
          const notification = await Notification.create({
            recipient: uid,
            actor: req.user._id,
            type: "issue_assignment",
            message: `${req.user.name} assigned you to issue "${issue.title}"`,
            project: issue.project,
            issue: issue._id,
          });
          const populated = await Notification.findById(notification._id).populate("actor", "name email").populate("project", "name").populate("issue", "title");
          if (io) io.to(uid.toString()).emit("notification", populated);
        } catch (err) {}
      }

      try {
        const newAssigneeUsers = await User.find({ _id: { $in: newlyAssignedIds } }).select("name email");
        await sendIssueAssignmentEmail({
          assignees: newAssigneeUsers.map(u => ({ name: u.name, email: u.email })),
          issueTitle: issue.title,
          issueDescription: issue.description || "",
          projectName: project.name,
          priority: issue.priority,
          status: issue.status,
          issueId: issue._id.toString(),
          assignerName: req.user.name,
        });
      } catch (emailErr) {
        console.error("Assignment email error (assignMembers):", emailErr.message);
      }
    }

    res.json(updated);
  } catch (err) { res.status(500).json({ message: err.message }); }
};


export const summarizeIssue = async (req, res) => {
  try {
    const { issueId } = req.params;
    const issue = await Issue.findById(issueId)
      .populate("createdBy", "name")
      .populate("assignedTo", "name");
    if (!issue) return res.status(404).json({ message: "Issue not found" });

    const Comment = (await import("../models/Comment.js")).default;
    const comments = await Comment.find({ issue: issueId })
      .populate("user", "name")
      .sort({ createdAt: 1 });

    const prompt = `You are a senior software engineer analyzing a bug report. Provide a concise structured analysis.

Issue Title: ${issue.title}
Type: ${issue.type}
Priority: ${issue.priority}
Status: ${issue.status}
Description: ${issue.description || "No description provided"}
Comments (${comments.length}):
${comments.map(c => `- ${c.user?.name || "Unknown"}: ${c.text}`).join("\n") || "No comments"}

Respond in this exact JSON format with no extra text:
{
  "summary": "2-3 sentence summary of the issue",
  "rootCause": "Most likely root cause based on available info",
  "suggestedFix": "Concrete suggestion to fix this",
  "severity": "Critical | High | Medium | Low",
  "estimatedEffort": "Quick fix (< 1hr) | Medium (1-4hrs) | Complex (1-2 days) | Large (3+ days)"
}`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "nvidia/nemotron-3-super-120b-a12b:free",
        messages: [{ role: "user", content: prompt }],
      }),
    });

   const data = await response.json();
console.log("OpenRouter response:", JSON.stringify(data));
const text = data.choices[0].message.content;
    const clean = text.replace(/```json|```/g, "").trim();
    const analysis = JSON.parse(clean);

    res.json(analysis);
  } catch (err) {
    console.error("Summarize error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const chatWithIssue = async (req, res) => {
  try {
    const { issueId } = req.params;
    const { message, history = [] } = req.body;

    const issue = await Issue.findById(issueId)
      .populate("createdBy", "name")
      .populate("assignedTo", "name");
    
    if (!issue) return res.status(404).json({ message: "Issue not found" });

    const Comment = (await import("../models/Comment.js")).default;
    const comments = await Comment.find({ issue: issueId })
      .populate("user", "name")
      .sort({ createdAt: 1 });

    const systemPrompt = `You are a helpful AI assistant for a bug tracking tool. You are helping a user with a specific issue.
    
Issue Context:
Title: ${issue.title}
Type: ${issue.type}
Priority: ${issue.priority}
Status: ${issue.status}
Description: ${issue.description || "No description provided"}
Comments (${comments.length}):
${comments.map(c => `- ${c.user?.name || "Unknown"}: ${c.text}`).join("\n") || "No comments"}

Answer the user's questions or requests based on this context. Keep your answers concise, technical, and helpful. Use markdown for code and formatting. Never break out of character.`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...history.map(m => ({ role: m.role, content: m.content })),
      { role: "user", content: message }
    ];

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "nvidia/nemotron-3-super-120b-a12b:free",
        messages,
      }),
    });

    const data = await response.json();
    const reply = data.choices && data.choices[0] ? data.choices[0].message.content : "Sorry, I could not generate a response at this time.";

    res.json({ reply });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ message: err.message });
  }
};

