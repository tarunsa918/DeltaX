import mongoose, { Schema } from "mongoose";

const LogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    userEmail: { type: String, default: null },
    userName: { type: String, default: null },
    action: { type: String, required: true }, // e.g. "PAGE_VISIT", "LOGIN", "API_CALL"
    path: { type: String, default: null },    // which page/route they visited
    ip: { type: String, default: null },
    userAgent: { type: String, default: null },
    country: { type: String, default: null },
    city: { type: String, default: null },
    level: {
      type: String,
      enum: ["info", "warn", "error", "debug"],
      default: "info",
    },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);
const Log = mongoose.model("Log",LogSchema);
export default Log;