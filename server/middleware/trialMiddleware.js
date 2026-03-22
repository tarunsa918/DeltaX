import User from "../models/User.js";

export const checkTrial = async (req, res, next) => {
  console.log("checkTrial hit, req.user:", req.user); // add this
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) return res.status(401).json({ message: "User not found" });
    
    // Pro users always pass
    if (user.plan === "pro") return next();

    // If no trialStartDate, set it now (existing users get fresh 7 days)
    if (!user.trialStartDate) {
      user.trialStartDate = new Date();
      await user.save();
      return next();
    }

    const daysDiff = (new Date() - new Date(user.trialStartDate)) / (1000 * 60 * 60 * 24);
    if (daysDiff > 7)
      return res.status(403).json({ message: "Trial expired. Please upgrade to Pro.", trialExpired: true });

    next();
  } catch (err) {
    console.error("checkTrial error:", err.message);
    res.status(500).json({ message: err.message });
  }
};