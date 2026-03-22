import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Log from "../models/Log.js";

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// ── Brevo HTTP email sender (no SMTP, no ports) ────────────────
const sendEmail = async ({ to, subject, html }) => {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": process.env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender: { name: "DeltaX", email: "tarunsa918@gmail.com" },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Brevo API error");
  }

  return response.json();
};

// ── helpers ────────────────────────────────────────────────────
const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

export const RegisterUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });

    if (password.length < 8)
      return res.status(400).json({ message: "Password must be at least 8 characters" });

    if (!/[^A-Za-z0-9]/.test(password))
      return res.status(400).json({ message: "Password must contain at least one special character" });

    const normalizeEmail = email.toLowerCase();
    const userExists = await User.findOne({ email: normalizeEmail });

    if (!userExists || !userExists.isVerified) {
      return res.status(400).json({ message: "Please verify your email first" });
    }

    if (userExists.password) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    userExists.name = name;
    userExists.password = hashedPassword;
    await userExists.save();

    res.status(201).json({
      _id: userExists._id,
      name: userExists.name,
      email: userExists.email,
      avatar: userExists.avatar,
      token: generateToken(userExists._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const LogIn = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const normalizeEmail = email.toLowerCase();
    const user = await User.findOne({ email: normalizeEmail });
    if (!user) {
      return res.status(401).json({ message: "Invalid Email or password" });
    }

    if (!user.password) {
      return res.status(401).json({ message: "This account uses Google login" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/auth/profile
export const updateProfile = async (req, res) => {
  try {
    const { name, avatarColor } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ message: "Name is required" });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.name = name.trim();
    if (avatarColor) user.avatarColor = avatarColor;

    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      avatarColor: user.avatarColor,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addMemberToTeam = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: "userId is required" });

    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: "Team not found" });

    const isAdmin = team.members.some(
      (m) => m.user && m.user.equals(req.user._id) && m.role === "admin"
    );
    if (!isAdmin)
      return res.status(403).json({ message: "Only admins can add members" });

    const userToAdd = await User.findById(userId).select("name email");
    if (!userToAdd) return res.status(404).json({ message: "User not found" });

    const alreadyMember = team.members.some((m) => m.user && m.user.equals(userId));
    if (alreadyMember)
      return res.status(400).json({ message: `${userToAdd.name} is already a member` });

    team.members.push({ user: userId, role: "member" });
    await team.save();

    res.status(200).json({ message: `${userToAdd.name} added to team` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user || !user.password) {
      return res.json({ message: "If that email exists, a code was sent" });
    }

    const otp = generateOtp();
    const expiry = new Date(Date.now() + 10 * 60 * 1000);

    user.resetOtp = otp;
    user.resetOtpExpiry = expiry;
    await user.save();

    await sendEmail({
      to: user.email,
      subject: "Your DeltaX password reset code",
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;background:#0f0f1a;color:#e2e8f0;border-radius:12px;">
          <h2 style="color:#818cf8;margin-bottom:8px;">ΔX DeltaX</h2>
          <p style="color:#94a3b8;">Use the code below to reset your password. It expires in <strong>10 minutes</strong>.</p>
          <div style="text-align:center;margin:32px 0;">
            <span style="font-size:36px;font-weight:700;letter-spacing:10px;color:#f1f5f9;background:#1e1e2e;padding:16px 24px;border-radius:10px;">${otp}</span>
          </div>
          <p style="color:#475569;font-size:13px;">If you didn't request this, you can safely ignore this email.</p>
        </div>
      `,
    });

    res.json({ message: "If that email exists, a code was sent" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/auth/verify-otp
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp)
      return res.status(400).json({ message: "Email and code are required" });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.resetOtp || !user.resetOtpExpiry)
      return res.status(400).json({ message: "No reset request found" });

    if (user.resetOtpExpiry < new Date())
      return res.status(400).json({ message: "Code has expired" });

    if (user.resetOtp !== otp)
      return res.status(400).json({ message: "Invalid code" });

    res.json({ message: "Code verified", verified: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/auth/reset-password
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword)
      return res.status(400).json({ message: "All fields are required" });

    if (newPassword.length < 8)
      return res.status(400).json({ message: "Password must be at least 8 characters" });

    if (!/[^A-Za-z0-9]/.test(newPassword))
      return res.status(400).json({ message: "Password must contain at least one special character" });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.resetOtp || !user.resetOtpExpiry)
      return res.status(400).json({ message: "No reset request found" });

    if (user.resetOtpExpiry < new Date())
      return res.status(400).json({ message: "Code has expired" });

    if (user.resetOtp !== otp)
      return res.status(400).json({ message: "Invalid code" });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetOtp = null;
    user.resetOtpExpiry = null;
    await user.save();

    res.json({ message: "Password reset successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/auth/send-verify-otp
export const sendVerifyOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const normalizeEmail = email.toLowerCase();
    const otp = generateOtp();
    const expiry = new Date(Date.now() + 10 * 60 * 1000);

    let user = await User.findOne({ email: normalizeEmail });

    if (user && user.isVerified && user.password) {
      return res.status(400).json({ message: "Email already registered" });
    }

    if (user) {
      user.verifyOtp = otp;
      user.verifyOtpExpiry = expiry;
      await user.save();
    } else {
      await User.findOneAndUpdate(
        { email: normalizeEmail },
        {
          $set: {
            email: normalizeEmail,
            verifyOtp: otp,
            verifyOtpExpiry: expiry,
            isVerified: false,
            name: "pending",
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    await sendEmail({
      to: normalizeEmail,
      subject: "Verify your DeltaX email",
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;background:#0f0f1a;color:#e2e8f0;border-radius:12px;">
          <h2 style="color:#818cf8;margin-bottom:8px;">ΔX DeltaX</h2>
          <p style="color:#94a3b8;">Use the code below to verify your email. It expires in <strong>10 minutes</strong>.</p>
          <div style="text-align:center;margin:32px 0;">
            <span style="font-size:36px;font-weight:700;letter-spacing:10px;color:#f1f5f9;background:#1e1e2e;padding:16px 24px;border-radius:10px;">${otp}</span>
          </div>
          <p style="color:#475569;font-size:13px;">If you didn't request this, you can safely ignore this email.</p>
        </div>
      `,
    });

    res.json({ message: "Verification code sent" });
  } catch (error) {
    console.error("sendVerifyOtp error:", error);
    res.status(500).json({ message: error.message });
  }
};

// POST /api/auth/verify-email-otp
export const verifyEmailOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp)
      return res.status(400).json({ message: "Email and code are required" });

    const user = await User.findOne({ email: email.toLowerCase() });

    console.log(
      "verifyEmailOtp — user found:",
      user?.email,
      "| storedOtp:",
      user?.verifyOtp,
      "| submitted:",
      otp
    );

    if (!user || !user.verifyOtp || !user.verifyOtpExpiry)
      return res.status(400).json({ message: "No verification request found" });

    if (user.verifyOtpExpiry < new Date())
      return res.status(400).json({ message: "Code has expired" });

    if (user.verifyOtp !== otp)
      return res.status(400).json({ message: "Invalid code" });

    user.verifyOtp = null;
    user.verifyOtpExpiry = null;
    user.isVerified = true;
    await user.save();

    res.json({ message: "Email verified", verified: true });
  } catch (error) {
    console.error("verifyEmailOtp error:", error);
    res.status(500).json({ message: error.message });
  }
};