import nodemailer, { Transporter } from "nodemailer";

// ── Transporter (created once, reused) ───────────────────────────────────────
let _transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (_transporter) return _transporter;

  _transporter = nodemailer.createTransport({
    host:   process.env.SMTP_HOST!,
    port:   Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",   
    auth: {
      user: process.env.SMTP_USER!,
      pass: process.env.SMTP_PASS!,
    },
  });

  return _transporter;
}

// ── Verify connection on startup  ───────
export async function verifyMailer(): Promise<void> {
  try {
    await getTransporter().verify();
    console.log("[mailer] SMTP connection OK");
  } catch (err) {
    console.warn("[mailer] SMTP connection failed:", (err as Error).message);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// sendSupervisorInvite
// Called when org admin creates a new supervisor.
// ─────────────────────────────────────────────────────────────────────────────
interface SupervisorInviteOptions {
  to:        string;
  firstName: string;
  inviteUrl: string;   // e.g. https://yourapp.com/supervisor/accept-invite?token=abc123
}

// ─────────────────────────────────────────────────────────────────────────────
// sendStudentInvite
// Called when org admin invites one or more students to join SafeNet.
// ─────────────────────────────────────────────────────────────────────────────
interface StudentInviteOptions {
  to:         string;
  firstName:  string;
  orgName:    string;
  acceptUrl:  string;
}

export async function sendStudentInvite(opts: StudentInviteOptions): Promise<void> {
  const { to, firstName, orgName, acceptUrl } = opts;

  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f8f7ff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr><td align="center" style="padding:40px 16px;">
      <table width="480" cellpadding="0" cellspacing="0"
             style="background:#fff;border-radius:16px;border:1px solid #e9e5ff;overflow:hidden;">

        <!-- Header bar -->
        <tr>
          <td style="background:linear-gradient(135deg,#7c3aed,#9333ea);padding:28px 32px;">
            <p style="margin:0;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.5px;">
              🛡️ SafeNet
            </p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:32px;">
            <h1 style="margin:0 0 8px;font-size:20px;font-weight:700;color:#1e1b4b;">
              You've been invited to SafeNet
            </h1>
            <p style="margin:0 0 24px;font-size:14px;color:#6b7280;line-height:1.6;">
              Hi ${firstName}, <strong>${orgName}</strong> has added you to their
              cybersecurity awareness programme on SafeNet.<br/><br/>
              Click the button below to set your password and activate your account.
            </p>

            <!-- CTA button -->
            <table cellpadding="0" cellspacing="0">
              <tr>
                <td style="border-radius:10px;background:#7c3aed;">
                  <a href="${acceptUrl}"
                     style="display:inline-block;padding:14px 32px;color:#fff;
                            font-size:14px;font-weight:600;text-decoration:none;
                            border-radius:10px;">
                    Set Password &amp; Activate Account →
                  </a>
                </td>
              </tr>
            </table>

            <p style="margin:24px 0 0;font-size:12px;color:#9ca3af;line-height:1.6;">
              If you didn't expect this email you can safely ignore it.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:16px 32px;background:#faf9ff;border-top:1px solid #f3f0ff;">
            <p style="margin:0;font-size:11px;color:#c4b5fd;">
              SafeNet · Cybersecurity Awareness Platform
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
  `;

  await getTransporter().sendMail({
    from:    `"SafeNet" <${process.env.SMTP_FROM ?? process.env.SMTP_USER}>`,
    to,
    subject: `${orgName} has invited you to SafeNet`,
    html,
  });
}

export async function sendSupervisorInvite(opts: SupervisorInviteOptions): Promise<void> {
  const { to, firstName, inviteUrl } = opts;

  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f8f7ff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr><td align="center" style="padding:40px 16px;">
      <table width="480" cellpadding="0" cellspacing="0"
             style="background:#fff;border-radius:16px;border:1px solid #e9e5ff;overflow:hidden;">

        <!-- Header bar -->
        <tr>
          <td style="background:linear-gradient(135deg,#7c3aed,#9333ea);padding:28px 32px;">
            <p style="margin:0;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.5px;">
              🛡️ SafeNet
            </p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:32px;">
            <h1 style="margin:0 0 8px;font-size:20px;font-weight:700;color:#1e1b4b;">
              You've been invited as a Supervisor
            </h1>
            <p style="margin:0 0 24px;font-size:14px;color:#6b7280;line-height:1.6;">
              Hi ${firstName}, an organisation admin has added you as a
              <strong>Supervisor</strong> on SafeNet. Click the button below to
              set your password and activate your account.
            </p>

            <!-- CTA button -->
            <table cellpadding="0" cellspacing="0">
              <tr>
                <td style="border-radius:10px;background:#7c3aed;">
                  <a href="${inviteUrl}"
                     style="display:inline-block;padding:14px 32px;color:#fff;
                            font-size:14px;font-weight:600;text-decoration:none;
                            border-radius:10px;">
                    Accept Invite &amp; Set Password
                  </a>
                </td>
              </tr>
            </table>

            <p style="margin:24px 0 0;font-size:12px;color:#9ca3af;line-height:1.6;">
              This link expires in <strong>7 days</strong>. If you didn't expect
              this invitation you can safely ignore this email.
            </p>
            <p style="margin:8px 0 0;font-size:11px;color:#d1d5db;word-break:break-all;">
              ${inviteUrl}
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:16px 32px;background:#faf9ff;border-top:1px solid #f3f0ff;">
            <p style="margin:0;font-size:11px;color:#c4b5fd;">
              SafeNet · Cybersecurity Awareness Platform
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
  `;
  await getTransporter().sendMail({
    from:    `"SafeNet" <${process.env.SMTP_FROM ?? process.env.SMTP_USER}>`,
    to,
    subject: "You've been invited as a Supervisor on SafeNet",
    html,
  });
}

interface OTPEmailOptions {
  to: string;
  otp: string;
}

export async function sendOTPEmail(opts: OTPEmailOptions): Promise<void> {
  const { to, otp } = opts;

  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f8f7ff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr><td align="center" style="padding:40px 16px;">
      <table width="480" cellpadding="0" cellspacing="0"
             style="background:#fff;border-radius:16px;border:1px solid #e9e5ff;overflow:hidden;">
        <tr>
          <td style="background:linear-gradient(135deg,#7c3aed,#9333ea);padding:28px 32px;">
            <p style="margin:0;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.5px;">
              🛡️ SafeNet
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;">
            <h1 style="margin:0 0 8px;font-size:20px;font-weight:700;color:#1e1b4b;">
              Password Reset OTP
            </h1>
            <p style="margin:0 0 24px;font-size:14px;color:#6b7280;line-height:1.6;">
              Use the code below to reset your SafeNet password. It expires in <strong>10 minutes</strong>.
            </p>
            <div style="font-size:36px;font-weight:700;letter-spacing:12px;color:#7c3aed;
                        background:#f3f0ff;padding:20px;text-align:center;border-radius:8px;margin:20px 0;">
              ${otp}
            </div>
            <p style="margin:24px 0 0;font-size:12px;color:#9ca3af;line-height:1.6;">
              If you did not request this, you can safely ignore this email.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 32px;background:#faf9ff;border-top:1px solid #f3f0ff;">
            <p style="margin:0;font-size:11px;color:#c4b5fd;">
              SafeNet · Cybersecurity Awareness Platform
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
  `;

  await getTransporter().sendMail({
    from:    `"SafeNet" <${process.env.SMTP_FROM ?? process.env.SMTP_USER}>`,
    to,
    subject: "Your SafeNet Password Reset OTP",
    html,
  });
}