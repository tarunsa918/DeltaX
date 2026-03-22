import Activity from "../models/Activity.js";
import Notification from "../models/Notification.js";
import Project from "../models/Project.js";

const logActivity = async ({ userId, projectId, issueId = null, action }) => {
  try {
    // 1. Log the activity as before
    await Activity.create({
      user: userId,
      project: projectId,
      issue: issueId,
      action,
    });

    // 2. Find all project members to notify (except the actor)
    const project = await Project.findById(projectId).select("members owner");
    if (!project) return;

    const recipients = [
      ...project.members.map(m => m.toString()),
      project.owner.toString(),
    ].filter((id, index, self) =>
      self.indexOf(id) === index && id !== userId.toString()
    );

    if (recipients.length === 0) return;

    // 3. Create a notification for each recipient
    const notifications = await Notification.insertMany(
      recipients.map(recipientId => ({
        recipient: recipientId,
        actor: userId,
        project: projectId,
        issue: issueId,
        message: action,
        read: false,
      }))
    );

    // 4. Emit via Socket.io to each recipient's room
    try {
      const { io } = await import("../server.js");
      const populated = await Notification.findById(notifications[0]._id)
        .populate("actor", "name email")
        .populate("project", "name");

      for (const recipientId of recipients) {
        // Emit to each user's personal room
        io.to(recipientId).emit("notification", {
          _id: populated._id,
          message: action,
          actor: populated.actor,
          project: populated.project,
          issue: issueId,
          read: false,
          createdAt: populated.createdAt,
        });
      }
    } catch (socketErr) {
      console.error("Socket emit error:", socketErr.message);
    }

  } catch (error) {
    console.error("Activity Log Error:", error.message);
  }
};

export default logActivity;