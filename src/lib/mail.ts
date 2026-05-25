import nodemailer from "nodemailer";

export async function sendCEONotification(subject: string, text: string, html?: string) {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  const to = process.env.EMAIL_NOTIFY_TO || user;

  // If placeholders or empty, log to console but don't crash
  if (!user || !pass || user.includes("your-gmail") || pass.includes("your-16-char")) {
    console.log(`[EMAIL NOTIFICATION MOCKED]:\nSubject: ${subject}\nBody: ${text}`);
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });

    const info = await transporter.sendMail({
      from: `"NEXUS OS Command Centre" <${user}>`,
      to,
      subject: `[NEXUS OS] ${subject}`,
      text,
      html: html || text.replace(/\n/g, "<br>"),
    });

    console.log(`[EMAIL NOTIFICATION SENT]: ${info.messageId}`);
  } catch (error) {
    console.error("[EMAIL NOTIFICATION ERROR]:", error);
  }
}
