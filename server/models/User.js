import mongoose, { Schema } from "mongoose";

const UserSchema = new Schema(
  {

    name: { type: String, required: true },

    email: { type: String, required: true, unique: true },

    password: { type: String, required: false },

    googleId: { type: String, default: null },

    avatar: { type: String, default: null },

    avatarColor: { type: String, default: "#6366f1" },

    resetOtp: { type: String, default: null },

    resetOtpExpiry: { type: Date, default: null },

    verifyOtp: { type: String, default: null },

    verifyOtpExpiry: { type: Date, default: null },

    isVerified: { type: Boolean, default: false },

    plan: { type: String, enum: ["free", "pro"], default: "free" },

    trialStartDate: { type: Date, default: Date.now },

    subscriptionId: { type: String },

    subscriptionStatus: { type: String },

  },
  { timestamps: true },
);

const User = mongoose.model("User", UserSchema);

export default User;
