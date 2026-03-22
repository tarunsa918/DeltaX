// server/middleware/adminOnly.js
// 🔒 Add YOUR email here — only this email can access admin routes
const ADMIN_EMAILS = ["tarunsa918@gmail.com"]; // <-- change this to your email

export const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Not authorized" });
  }
  if (!ADMIN_EMAILS.includes(req.user.email)) {
    return res.status(403).json({ message: "Forbidden: Admins only" });
  }
  next();
};