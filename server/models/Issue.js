import mongoose from 'mongoose';

const issueSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  // ✅ NEW: Issue type field
  type: {
    type: String,
    enum: ["Bug", "Feature", "Improvement", "Task"],
    default: "Bug",
  },
  priority: {
    type: String,
    enum: ["Low", "Medium", "High"],
    default: "Medium",
  },
  status: {
    type: String,
    enum: ["Todo", "In Progress", "Done"],
    default: "Todo",
  },
  dueDate: {
    type: Date,
    default: null,
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project",
    required: true,
  },
  assignedTo: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  commits: [
    {
      sha:       { type: String },
      message:   { type: String },
      author:    { type: String },
      url:       { type: String },
      timestamp: { type: Date },
    }
  ],
}, { timestamps: true });

export default mongoose.model("Issue", issueSchema);