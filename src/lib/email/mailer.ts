import nodemailer from "nodemailer";

export type InviteEmailResult = {
  sent: boolean;
  reason?: string;
};

export function getAppBaseUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

export async function sendInviteEmail(params: {
  to: string;
  fullName: string;
  invitePath: string;
}): Promise<InviteEmailResult> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user || "no-reply@hrflow.dev";

  if (!host || !user || !pass) {
    return {
      sent: false,
      reason: "SMTP environment variables are not configured.",
    };
  }

  const inviteUrl = `${getAppBaseUrl().replace(/\/$/, "")}${params.invitePath}`;

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from,
      to: params.to,
      subject: "You are invited to join HRFlow",
      text: [
        `Hi ${params.fullName},`,
        "",
        "An HRFlow workspace account has been created for you.",
        `Activate your account and set your password here: ${inviteUrl}`,
        "",
        "This invitation expires in 48 hours.",
      ].join("\n"),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #1c1613;">
          <h2 style="margin: 0 0 12px;">Welcome to HRFlow, ${params.fullName}</h2>
          <p style="margin: 0 0 16px; line-height: 1.5;">
            An HRFlow workspace account has been created for you. Click the button below to set your password and activate your account.
          </p>
          <p style="margin: 0 0 20px;">
            <a href="${inviteUrl}" style="display: inline-block; background: #5c3a21; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-weight: 600;">
              Activate Account
            </a>
          </p>
          <p style="font-size: 12px; color: #6e6259;">
            Or copy this link: <a href="${inviteUrl}">${inviteUrl}</a><br/>
            This invitation expires in 48 hours.
          </p>
        </div>
      `,
    });

    return { sent: true };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to send email.";
    return { sent: false, reason: message };
  }
}
