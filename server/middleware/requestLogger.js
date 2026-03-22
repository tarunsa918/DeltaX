// server/middleware/requestLogger.js
// Just add this ONE middleware in your index.js/app.js and EVERY route gets logged automatically

import Log from "../models/Log.js";

export const requestLogger = async (req, res, next) => {
  // Skip logging for these paths (noisy / unnecessary)
  const skipPaths = ["/favicon.ico", "/health", "/_next"];
  if (skipPaths.some((p) => req.path.startsWith(p))) return next();

  // Capture response status after it's sent
  const originalSend = res.json.bind(res);
  res.json = function (body) {
    res._responseBody = body;
    return originalSend(body);
  };

  res.on("finish", async () => {
    try {
      const status = res.statusCode;
      const level =
        status >= 500 ? "error" :
        status >= 400 ? "warn" :
        "info";

      await Log.create({
        userId:    req.user?._id    || null,
        userEmail: req.user?.email  || null,
        userName:  req.user?.name   || null,
        action:    `${req.method} ${req.path}`,  // e.g. "POST /api/auth/login"
        path:      req.originalUrl,
        ip:        req.headers["x-forwarded-for"]?.split(",")[0] || req.socket?.remoteAddress || null,
        userAgent: req.headers["user-agent"] || null,
        level,
        metadata: {
          statusCode: status,
          method: req.method,
          body: sanitizeBody(req.body), // strips passwords
        },
      });
    } catch (err) {
      // Never crash the app because of logging
      console.error("requestLogger error:", err.message);
    }
  });

  next();
};

// Remove sensitive fields before saving to DB
function sanitizeBody(body) {
  if (!body || typeof body !== "object") return {};
  const sensitive = ["password", "newPassword", "otp", "token", "resetOtp", "verifyOtp"];
  const cleaned = { ...body };
  sensitive.forEach((key) => {
    if (cleaned[key]) cleaned[key] = "***";
  });
  return cleaned;
}