import dotenv from "dotenv";
dotenv.config();

console.log("BREVO_API_KEY:", process.env.BREVO_API_KEY ? "loaded" : "MISSING");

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

// ─── Team / Project Invite Email ─────────────────────────────────────────────
export const sendInviteEmail = async ({ to, inviterName, teamName, projectName, token, code, type }) => {
  try {
    const baseUrl = process.env.CLIENT_URL || "http://localhost:3000";

    const isTeam = type === "team";
    const subject = isTeam
      ? `You've been invited to join team "${teamName}"`
      : `You've been invited to join project "${projectName}"`;

    const acceptLink = isTeam
      ? `${baseUrl}/invite/team/accept/${token}`
      : `${baseUrl}/invite/project/accept/${token}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
        <h2>${subject}</h2>
        <p><strong>${inviterName}</strong> has invited you to join <strong>${isTeam ? teamName : projectName}</strong> on DeltaX.</p>
        <a href="${acceptLink}" style="
          display: inline-block;
          padding: 12px 24px;
          background: #4F46E5;
          color: white;
          border-radius: 6px;
          text-decoration: none;
          margin: 16px 0;
        ">Accept Invite</a>
        ${code ? `<p>Or use this invite code: <strong>${code}</strong></p>` : ""}
        <p style="color: #888; font-size: 12px;">This invite expires in 7 days. If you didn't expect this, ignore this email.</p>
      </div>
    `;

    await sendEmail({ to, subject, html });
    console.log("Invite email sent to:", to);
  } catch (error) {
    console.error("Email error:", error.message);
    throw error;
  }
};

// ─── Issue Assignment Email ───────────────────────────────────────────────────
export const sendIssueAssignmentEmail = async ({
  assignees,
  issueTitle,
  issueDescription,
  projectName,
  priority,
  status,
  issueId,
  assignerName,
}) => {
  const baseUrl = process.env.CLIENT_URL || "http://localhost:3000";
  const issueLink = `${baseUrl}/issues/${issueId}`;

  const priorityColor = { Low: "#22c55e", Medium: "#f59e0b", High: "#ef4444" };
  const badgeColor = priorityColor[priority] || "#6b7280";

  const emailPromises = assignees.map(({ name, email }) => {
    const subject = `[DeltaX] You've been assigned: "${issueTitle}"`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">

        <div style="background: #4F46E5; padding: 24px 32px;">
          <h1 style="margin: 0; color: white; font-size: 20px;">ΔX DeltaX</h1>
          <p style="margin: 4px 0 0; color: #c7d2fe; font-size: 14px;">Issue Assignment Notification</p>
        </div>

        <div style="padding: 28px 32px; background: #ffffff;">
          <p style="margin: 0 0 16px; font-size: 15px; color: #111827;">Hi <strong>${name}</strong>,</p>
          <p style="margin: 0 0 20px; font-size: 15px; color: #374151;">
            <strong>${assignerName}</strong> has assigned you to an issue in project <strong>${projectName}</strong>.
          </p>

          <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
            <h2 style="margin: 0 0 8px; font-size: 17px; color: #111827;">${issueTitle}</h2>
            ${issueDescription
              ? `<p style="margin: 0 0 16px; font-size: 14px; color: #6b7280; line-height: 1.6;">${issueDescription}</p>`
              : ""}
            <div style="display: flex; gap: 12px; flex-wrap: wrap; margin-top: 12px;">
              <span style="background: ${badgeColor}; color: white; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600;">${priority} Priority</span>
              <span style="background: #e0e7ff; color: #3730a3; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600;">${status}</span>
              <span style="background: #f3f4f6; color: #374151; padding: 3px 10px; border-radius: 999px; font-size: 12px;">📁 ${projectName}</span>
            </div>
          </div>

          <a href="${issueLink}" style="display: inline-block; padding: 12px 28px; background: #4F46E5; color: white; border-radius: 6px; text-decoration: none; font-size: 15px; font-weight: 600;">View Issue →</a>
          <p style="margin: 20px 0 0; font-size: 13px; color: #9ca3af;">
            Or copy this link: <a href="${issueLink}" style="color: #4F46E5;">${issueLink}</a>
          </p>
        </div>

        <div style="background: #f9fafb; padding: 16px 32px; border-top: 1px solid #e5e7eb;">
          <p style="margin: 0; font-size: 12px; color: #9ca3af;">
            You're receiving this because you were assigned to an issue on DeltaX.
          </p>
        </div>

      </div>
    `;

    return sendEmail({ to: email, subject, html });
  });

  const results = await Promise.allSettled(emailPromises);
  results.forEach(({ status, reason }, i) => {
    if (status === "rejected") {
      console.error(`Failed to send assignment email to ${assignees[i]?.email}:`, reason);
    }
  });
};