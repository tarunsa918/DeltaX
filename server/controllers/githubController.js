import crypto from "crypto";
import axios from "axios";
import Issue from "../models/Issue.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
// ── Add this helper at the top of the file (after imports) ──
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const shortId = (id = "") => {
  const hex = id.replace(/[^a-f0-9]/gi, "");
  let code = "";
  for (let i = 0; i < 6; i++) {
    const byte = parseInt(hex.slice(i * 2, i * 2 + 2), 16) || i * 37;
    code += LETTERS[byte % LETTERS.length];
  }
  return code || "XXXXXX";
};

// ── Helper: GitHub API with user token ───────────────────────────────────────
const githubApi = (token) =>
  axios.create({
    baseURL: "https://api.github.com",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
    },
  });

// ── Step 1: Redirect to GitHub OAuth ─────────────────────────────────────────
export const redirectToGithub = (req, res) => {
  const { projectId } = req.params;

  const token = req.query.token;
  if (!token) return res.status(401).json({ message: "Not authorized, no token" });

  const state = Buffer.from(
    JSON.stringify({
      projectId,
      userId: req.user._id.toString(),
      token,
    })
  ).toString("base64");

  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", process.env.GITHUB_CLIENT_ID);
  url.searchParams.set("scope", "repo admin:repo_hook");
  url.searchParams.set("state", state);
  url.searchParams.set(
    "redirect_uri",
    `${process.env.SERVER_URL}/api/github/oauth/callback`
  );

  res.redirect(url.toString());
};

// ── Step 2: GitHub redirects back with code ───────────────────────────────────
export const githubOAuthCallback = async (req, res) => {
  const { code, state } = req.query;
  if (!code)
    return res.redirect(`${process.env.CLIENT_URL}/login?error=github_failed`);

  try {
    const { projectId, userId } = JSON.parse(
      Buffer.from(state, "base64").toString()
    );

    const tokenRes = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: `${process.env.SERVER_URL}/api/github/oauth/callback`,
      },
      { headers: { Accept: "application/json" } }
    );

    const accessToken = tokenRes.data.access_token;
    if (!accessToken) throw new Error("No access token received from GitHub");

    // ✅ Always persist the latest GitHub token on the user
    await User.findByIdAndUpdate(userId, { githubToken: accessToken });

    const { data: repos } = await githubApi(accessToken).get(
      "/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator"
    );

    const repoList = repos.map((r) => ({
      name: r.full_name,   // ✅ always full_name (owner/repo)
      url: r.html_url,
      private: r.private,
    }));

    const encoded = encodeURIComponent(JSON.stringify(repoList));
    res.redirect(
      `${process.env.CLIENT_URL}/projects/${projectId}/settings?repos=${encoded}&token=${accessToken}`
    );
  } catch (err) {
    console.error("GitHub OAuth error:", err.message);
    res.redirect(`${process.env.CLIENT_URL}?error=github_failed`);
  }
};

// ── Step 3: User picks a repo → auto-create webhook ──────────────────────────
export const connectRepo = async (req, res) => {
  const { projectId } = req.params;
  const { repoFullName, accessToken: bodyToken } = req.body;

  // ── Validate inputs before touching GitHub ──────────────────────────────
  if (!repoFullName || !repoFullName.includes("/")) {
    return res.status(400).json({
      message: `Invalid repository name: "${repoFullName}". Expected format: owner/repo`,
    });
  }

  // ── FIX: Prefer token from request body, fall back to saved user token ──
  let accessToken = bodyToken;
  if (!accessToken) {
    const user = await User.findById(req.user._id);
    accessToken = user?.githubToken;
  }

  if (!accessToken) {
    return res.status(401).json({
      message: "GitHub access token missing. Please reconnect GitHub.",
    });
  }

  try {
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const webhookUrl = `${process.env.SERVER_URL}/api/github/webhook`;
    const secret = process.env.GITHUB_WEBHOOK_SECRET || "";

    // ── Delete old webhook if switching repos ──────────────────────────────
    if (project.github?.webhookId && project.github?.repoFullName) {
      try {
        await githubApi(accessToken).delete(
          `/repos/${project.github.repoFullName}/hooks/${project.github.webhookId}`
        );
      } catch (_) {
        // Ignore — webhook may already be gone
      }
    }

    // ── FIX: Check for existing webhooks to avoid duplicate creation ───────
    let existingHookId = null;
    try {
      const { data: existingHooks } = await githubApi(accessToken).get(
        `/repos/${repoFullName}/hooks`
      );
      const duplicate = existingHooks.find(
        (h) => h.config?.url === webhookUrl
      );
      if (duplicate) {
        existingHookId = duplicate.id;
        console.log(`Reusing existing webhook ${existingHookId} on ${repoFullName}`);
      }
    } catch (hookCheckErr) {
      // If we can't list hooks (e.g. no admin access), try creating anyway
      console.warn("Could not list existing hooks:", hookCheckErr.response?.data?.message || hookCheckErr.message);
    }

    let hookId;

    if (existingHookId) {
      // ── Update existing webhook ──────────────────────────────────────────
      const { data: updatedHook } = await githubApi(accessToken).patch(
        `/repos/${repoFullName}/hooks/${existingHookId}`,
        {
          active: true,
          events: ["push"],
          config: { url: webhookUrl, content_type: "json", secret, insecure_ssl: "0" },
        }
      );
      hookId = updatedHook.id;
    } else {
      // ── Create new webhook ───────────────────────────────────────────────
      const { data: newHook } = await githubApi(accessToken).post(
        `/repos/${repoFullName}/hooks`,
        {
          name: "web",
          active: true,
          events: ["push"],
          config: { url: webhookUrl, content_type: "json", secret, insecure_ssl: "0" },
        }
      );
      hookId = newHook.id;
    }

    // ── Save to project ────────────────────────────────────────────────────
    project.github = {
      repoFullName,
      repoUrl: `https://github.com/${repoFullName}`,
      webhookId: hookId.toString(),
      connectedBy: req.user._id,
      connectedAt: new Date(),
    };
    await project.save();

    // ── Persist latest token on user ───────────────────────────────────────
    await User.findByIdAndUpdate(req.user._id, { githubToken: accessToken });

    res.json({ message: "GitHub repo connected!", github: project.github });
  } catch (err) {
    const ghMessage = err.response?.data?.message;
    const ghErrors = err.response?.data?.errors;
    const status = err.response?.status || 500;

    console.error("Connect repo error:", ghMessage || err.message, ghErrors || "");

    // ── FIX: Return meaningful errors instead of raw 500 ──────────────────
    if (status === 404) {
      return res.status(404).json({
        message: `Repository "${repoFullName}" not found or you don't have access.`,
      });
    }
    if (status === 403) {
      return res.status(403).json({
        message: "Permission denied. Make sure your GitHub account has admin access to this repo.",
      });
    }
    if (status === 422) {
      return res.status(422).json({
        message: ghMessage || "GitHub rejected the request. The webhook URL may already exist.",
        errors: ghErrors,
      });
    }

    res.status(500).json({
      message: ghMessage || err.message || "Failed to connect repository",
    });
  }
};

// ── Step 4: Disconnect repo ───────────────────────────────────────────────────
export const disconnectRepo = async (req, res) => {
  const { projectId } = req.params;
  try {
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const user = await User.findById(req.user._id);
    if (
      user?.githubToken &&
      project.github?.webhookId &&
      project.github?.repoFullName
    ) {
      try {
        await githubApi(user.githubToken).delete(
          `/repos/${project.github.repoFullName}/hooks/${project.github.webhookId}`
        );
      } catch (_) {
        // Ignore — webhook may already be deleted
      }
    }

    project.github = {
      repoFullName: null,
      repoUrl: null,
      webhookId: null,
      connectedBy: null,
      connectedAt: null,
    };
    await project.save();

    res.json({ message: "GitHub disconnected" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── Webhook handler (push events) ────────────────────────────────────────────
const verifySignature = (req) => {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret) return true;
  const sig = req.headers["x-hub-signature-256"];
  if (!sig) return false;
  const hmac = crypto.createHmac("sha256", secret);
  hmac.update(JSON.stringify(req.body));
  const digest = "sha256=" + hmac.digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(digest));
  } catch {
    return false;
  }
};

const parseIssueIds = (message = "") => {
  // 1. Check for close-keywords: fixes/closes/resolves followed by an ID
  const closeRegex = /(?:fixes|closes|resolves)[:\s]+#?([a-f0-9]{24}|[A-Z]{6})\b/gi;
  // 2. Check for ref-keywords: ref/references followed by an ID  
  const refRegex = /(?:ref|references)[:\s]+#?([a-f0-9]{24}|[A-Z]{6})\b/gi;
  // 3. Match any standalone uppercase 6-letter code (shortId) or 24-char hex (ObjectId)
  //    Only match uppercase sequences that look like shortIDs, NOT normal words
  const standaloneRegex = /\b([A-Z]{6})\b|\b([a-f0-9]{24})\b/g;
  
  const ids = new Map(); // id -> shouldClose

  let match;
  // Pass 1: close keywords
  while ((match = closeRegex.exec(message)) !== null) {
    ids.set(match[1].toUpperCase(), true);
  }
  
  // Pass 2: ref keywords (link but no close)
  while ((match = refRegex.exec(message)) !== null) {
    const id = match[1].toUpperCase();
    if (!ids.has(id)) ids.set(id, false);
  }

  // Pass 3: any standalone ID in message (no keyword needed)
  while ((match = standaloneRegex.exec(message)) !== null) {
    const id = (match[1] || match[2]).toUpperCase();
    if (!ids.has(id)) ids.set(id, false);
  }

  return Array.from(ids.entries()).map(([id, shouldClose]) => ({ id, shouldClose }));
};
export const handleGithubWebhook = async (req, res) => {
  try {
    console.log("\n========== GITHUB WEBHOOK RECEIVED ==========");
    console.log("Event:", req.headers["x-github-event"]);
    console.log("Repo:", req.body?.repository?.full_name);
    
    if (!verifySignature(req))
      return res.status(401).json({ message: "Invalid signature" });

    const event = req.headers["x-github-event"];
    if (event !== "push")
      return res.status(200).json({ message: `Ignored: ${event}` });

    const { commits = [] } = req.body;
    console.log(`Commits received: ${commits.length}`);
    if (!commits.length)
      return res.status(200).json({ message: "No commits" });

    // Find ALL projects linked to this repo (not just the first one!)
    const repoFullName = req.body.repository?.full_name;
    console.log("Looking up projects for repo:", repoFullName);
    const projects = await Project.find({ 
      "github.repoFullName": { $regex: new RegExp(`^${repoFullName}$`, "i") } 
    });
    
    if (!projects.length) {
      console.log("❌ No project found for repo:", repoFullName);
      return res.status(200).json({ message: `No project linked to ${repoFullName}` });
    }
    console.log(`✅ Found ${projects.length} project(s) for this repo`);

    // Pre-fetch ALL issues across ALL linked projects
    const projectIds = projects.map(p => p._id);
    const allIssues = await Issue.find({ project: { $in: projectIds } });
    console.log(`Total issues across all projects: ${allIssues.length}`);

    let linkedCount = 0;

    for (const commit of commits) {
      const { id: sha, message, author, url, timestamp } = commit;
      const issueRefs = parseIssueIds(message);
      console.log(`\nCommit: "${message}"`);
      console.log("Parsed refs:", JSON.stringify(issueRefs));

      for (const { id: issueId, shouldClose } of issueRefs) {
        let issue = null;

        if (issueId.length === 24) {
          // Full ObjectId
          issue = allIssues.find(i => i._id.toString() === issueId) || null;
          console.log(`  ObjectId ${issueId}: ${issue ? "FOUND" : "NOT FOUND"}`);
        } else {
          // ShortId — match against ALL issues across ALL projects
          issue = allIssues.find(i => shortId(i._id.toString()) === issueId.toUpperCase()) ?? null;
          console.log(`  ShortId ${issueId}: ${issue ? "FOUND (" + issue._id + ")" : "NOT FOUND"}`);
          if (!issue) {
            const existingShortIds = allIssues.map(i => shortId(i._id.toString()));
            console.log("  Available shortIds:", existingShortIds.join(", "));
          }
        }

        if (!issue) continue;

        const alreadyLinked = issue.commits.some((c) => c.sha === sha);
        if (!alreadyLinked) {
          issue.commits.push({
            sha,
            message,
            author: author?.name || author?.username || "Unknown",
            url,
            timestamp: new Date(timestamp),
          });
          console.log(`  ✅ Linked commit ${sha.slice(0, 7)} to issue "${issue.title}"`);
        } else {
          console.log(`  ⚠️ Commit ${sha.slice(0, 7)} already linked`);
        }

        if (shouldClose) issue.status = "Done";
        await issue.save();
        linkedCount++;
        
        // Emit socket event for real-time update
        const io = req.app?.get("io");
        if (io) {
            io.to(issue._id.toString()).emit("issueUpdated", issue);
        }
      }
    }

    console.log(`\n✅ Processed ${commits.length} commits, linked ${linkedCount} issues`);
    console.log("========== WEBHOOK DONE ==========\n");
    
    res.status(200).json({
      message: `Processed ${commits.length} commits, linked ${linkedCount} issues`,
    });
  } catch (err) {
    console.error("❌ Webhook error:", err);
    res.status(500).json({ message: err.message });
  }
};