import express from 'express';
import { RegisterUser, LogIn, getMe } from '../controllers/User.js';
import { protect } from '../middleware/authMiddleware.js';
import passport from 'passport';
import jwt from 'jsonwebtoken';
import '../config/passport.js';
import { updateProfile } from '../controllers/User.js';
import { forgotPassword, verifyOtp, resetPassword ,sendVerifyOtp,verifyEmailOtp} from "../controllers/User.js";

const router = express.Router();

router.post('/register', RegisterUser);
router.post('/login', LogIn);

// ✅ Get current user profile
router.get('/me', protect, getMe);
router.put("/profile", protect, updateProfile);

// ✅ Step 1: Redirect to Google
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email'],
  session: false,
}));

// ✅ Step 2: Google callback
router.get('/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${process.env.CLIENT_URL}/login?error=google_failed`
  }),
  (req, res) => {
    const token = jwt.sign(
      { id: req.user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.redirect(`${process.env.CLIENT_URL}/auth/google/success?token=${token}`);
  }
);

router.post("/forgot-password", forgotPassword);
router.post("/verify-otp",      verifyOtp);
router.post("/reset-password",  resetPassword);
router.post("/send-verify-otp",  sendVerifyOtp);
router.post("/verify-email-otp", verifyEmailOtp);

export default router;