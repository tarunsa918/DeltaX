import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User.js';

passport.use(new GoogleStrategy({
  clientID:     process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: `${process.env.BASE_URL}/api/auth/google/callback`,
}, async (accessToken, refreshToken, profile, done) => {
  try {
    const email    = profile.emails?.[0]?.value;
    const name     = profile.displayName;
    const googleId = profile.id;
    const avatar   = profile.photos?.[0]?.value; // ✅ Google profile photo URL

    if (!email) return done(null, false);

    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (user) {
      let changed = false;
      if (!user.googleId) { user.googleId = googleId; changed = true; }
      if (!user.avatar && avatar) { user.avatar = avatar; changed = true; }
      if (changed) await user.save();
      return done(null, user);
    }

    // New Google user
    user = await User.create({ name, email, googleId, avatar });
    return done(null, user);
  } catch (err) {
    return done(err, null);
  }
}));

export default passport;