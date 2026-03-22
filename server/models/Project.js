import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    owner:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members:     [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    assignedTeam:      { type: mongoose.Schema.Types.ObjectId, ref: "Team", default: null },
    inviteCode:        { type: String, default: null },
    inviteToken:       { type: String, default: null },
    inviteLinkEnabled: { type: Boolean, default: false },
    inviteExpiry:      { type: Date, default: null },

    // ✅ GitHub integration
    github: {
      repoFullName: { type: String, default: null }, // "owner/repo"
      repoUrl:      { type: String, default: null },
      webhookId:    { type: String, default: null }, // to delete webhook later
      connectedBy:  { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
      connectedAt:  { type: Date, default: null },
    },
  },
  { timestamps: true }
);

export default mongoose.models.Project || mongoose.model("Project", projectSchema);