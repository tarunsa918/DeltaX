import './env.js';
import express from "express";
import cors from 'cors';
import { createServer } from "http";
import { Server } from "socket.io";
import passport from 'passport';
import './config/passport.js';
import connectDB from "./config/db.js";
import { protect } from "./middleware/authMiddleware.js";
import authRoutes from './routes/User.js';
import projectRoute from './routes/Project.js';
import issueRoutes from './routes/issueRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import activityRoutes from "./routes/activityRoutes.js";
import teamRoutes from './routes/teamRoutes.js';
import inviteRoutes from './routes/inviteRoutes.js';
import notificationRoutes from './routes/Notificationroutes.js';
import githubRoutes from './routes/githubRoutes.js';
import todoRoutes from './routes/todoRoutes.js';
import mongoose from "mongoose";
import subscriptionRoutes from './routes/subscriptionRoutes.js';
import { checkTrial } from './middleware/trialMiddleware.js';
import logRoutes from './routes/logRoutes.js';
import { requestLogger } from "./middleware/requestLogger.js";

const PORT = process.env.PORT || 5000;

mongoose.connection.once("open", async () => {
  try {
    await mongoose.connection.collection("teams").dropIndex("slug_1");
    console.log("Dropped slug index");
  } catch (e) {
    console.log("No slug index to drop");
  }
});

connectDB();

const app = express();
const httpServer = createServer(app);

const allowedOrigins = [
  "http://localhost:3000",
  "https://delta-x-git-main-taruns-projects-58f3ce89.vercel.app",
  "https://deltax-ipq3.onrender.com"
];

// ✅ Fixed CORS — also accept any *.vercel.app preview deploy
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || /\.vercel\.app$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true
  }
});
app.set("io", io);

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);
  socket.on("join", (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined their room`);
  });
  socket.on("joinIssue", (issueId) => {
    socket.join(issueId);
    console.log(`Socket joined issue room ${issueId}`);
  });
  socket.on("leaveIssue", (issueId) => {
    socket.leave(issueId);
    console.log(`Socket left issue room ${issueId}`);
  });
  socket.on("disconnect", () => console.log("Socket disconnected:", socket.id));
});

app.use((req, res, next) => {
  console.log("Origin:", req.headers.origin);
  next();
});

app.use(express.json());
app.use(passport.initialize());
app.use(requestLogger);

app.use('/api/auth', authRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/github', githubRoutes);

app.use('/api/projects', protect, checkTrial, projectRoute);
app.use('/api/issues', protect, checkTrial, issueRoutes);
app.use("/api/comments", protect, checkTrial, commentRoutes);
app.use('/api/activity', protect, checkTrial, activityRoutes);
app.use('/api/teams', protect, checkTrial, teamRoutes);
app.use('/api/invite', protect, checkTrial, inviteRoutes);
app.use('/api/notifications', protect, checkTrial, notificationRoutes);
app.use('/api/todos', protect, todoRoutes);
app.use('/api', logRoutes);

app.get("/", (req, res) => res.send("this is homepage"));
app.get("/api/github/webhook-test", (req, res) => res.json({ status: "ok", message: "Webhook endpoint is reachable!", serverUrl: process.env.SERVER_URL }));

// Temporary debug endpoint to check stored GitHub connections
app.get("/api/github/debug-repos", async (req, res) => {
  try {
    const Project = (await import("./models/Project.js")).default;
    const Issue = (await import("./models/Issue.js")).default;
    const projects = await Project.find({ "github.repoFullName": { $ne: null } }).select("name github");
    const result = [];
    for (const p of projects) {
      const issueCount = await Issue.countDocuments({ project: p._id });
      const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
      const shortIdFn = (id = "") => {
        const hex = id.replace(/[^a-f0-9]/gi, "");
        let code = "";
        for (let i = 0; i < 6; i++) {
          const byte = parseInt(hex.slice(i * 2, i * 2 + 2), 16) || i * 37;
          code += LETTERS[byte % LETTERS.length];
        }
        return code || "XXXXXX";
      };
      const issues = await Issue.find({ project: p._id }).select("_id title");
      const issueList = issues.map(i => ({ id: i._id, title: i.title, shortId: shortIdFn(i._id.toString()) }));
      result.push({
        projectName: p.name,
        repoFullName: p.github?.repoFullName,
        issueCount,
        issues: issueList
      });
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/test', protect, (req, res) => res.json({ message: "Protected route working", user: req.user }));

httpServer.listen(PORT, () => console.log(`Server Started at PORT: ${PORT}`));

export { io };