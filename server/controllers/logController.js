import Log from "../models/Log.js";
import User from "../models/User.js";

// GET /api/admin/logs — fetch all logs with filters
export const getLogs = async (req, res) => {
  try {
    const { level, action, userId, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (level) filter.level = level;
    if (action) filter.action = { $regex: action, $options: "i" };
    if (userId) filter.userId = userId;

    const logs = await Log.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * Number(limit))
      .limit(Number(limit))
      .lean();

    const total = await Log.countDocuments(filter);
    res.json({ logs, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch logs", error: err.message });
  }
};

// DELETE /api/admin/logs — delete all or filtered logs
export const deleteLogs = async (req, res) => {
  try {
    const { level, userId } = req.body || {};
    const filter = {};
    if (level) filter.level = level;
    if (userId) filter.userId = userId;

    const result = await Log.deleteMany(filter);
    res.json({ message: "Logs deleted", deleted: result.deletedCount });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete logs", error: err.message });
  }
};

// GET /api/admin/users — all users for admin panel
export const getUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select("-password -resetOtp -resetOtpExpiry -verifyOtp -verifyOtpExpiry")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ users, total: users.length });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users", error: err.message });
  }
};
