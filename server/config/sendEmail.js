import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendInviteEmail = async ({ to, teamName, token }) => {
  const inviteLink = `${process.env.CLIENT_URL}/invite?token=${token}`;

  await transporter.sendMail({
    from: `"DeltaX" <${process.env.EMAIL_USER}>`,
    to,
    subject: `You're invited to join ${teamName} on DeltaX`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto">
        <h2>You've been invited to <strong>${teamName}</strong></h2>
        <p>Click below to accept. Expires in 7 days.</p>
        <a href="${inviteLink}"
          style="display:inline-block;padding:10px 24px;background:#7c3aed;
          color:white;border-radius:8px;text-decoration:none;font-weight:600">
          Accept Invite
        </a>
        <p style="color:#888;font-size:12px;margin-top:16px">${inviteLink}</p>
      </div>
    `,
  });
};