import nodemailer from "nodemailer";
import { env } from "../config/env";

let transporterVerified = false;
let transporterVerifyLogged = false;

const BRAND_TEAL = "#0f766e";
const BRAND_TEAL_LIGHT = "#ccfbf1";
const TEXT_DARK = "#1f2937";
const TEXT_MUTED = "#6b7280";
const BORDER = "#e5e7eb";
const BG_PAGE = "#f3f4f6";

function isEmailConfigured() {
  return Boolean(env.smtpHost && env.smtpUser && env.smtpPass && env.adminNotificationEmail);
}

/** From address must match SMTP_USER for Gmail deliverability. */
function getFromAddress() {
  const name = env.smtpFromName || "Fortix Website";
  return `"${name}" <${env.smtpUser}>`;
}

function getTransporter() {
  if (!isEmailConfigured()) return null;
  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: { user: env.smtpUser, pass: env.smtpPass },
  });
}

export async function verifyEmailTransport(): Promise<void> {
  if (!isEmailConfigured()) {
    console.warn("[email] SMTP not configured — email notifications will be skipped");
    return;
  }
  if (transporterVerifyLogged) return;

  try {
    const transporter = getTransporter();
    await transporter!.verify();
    transporterVerified = true;
    console.log(`[email] SMTP verified for ${env.smtpUser}`);
  } catch (err) {
    transporterVerified = false;
    console.error("[email] SMTP verification failed:", err);
  } finally {
    transporterVerifyLogged = true;
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function row(label: string, value: string) {
  const safe = escapeHtml(value).replace(/\n/g, "<br/>");
  return `<tr>
    <td style="padding:12px 16px;font-size:13px;font-weight:600;color:${TEXT_MUTED};vertical-align:top;width:140px;border-bottom:1px solid ${BORDER}">${escapeHtml(label)}</td>
    <td style="padding:12px 16px;font-size:14px;color:${TEXT_DARK};line-height:1.5;vertical-align:top;border-bottom:1px solid ${BORDER}">${safe}</td>
  </tr>`;
}

function wrapHtml(title: string, rows: string) {
  const fromName = env.smtpFromName || "Fortix Website";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:${BG_PAGE};font-family:Arial,Helvetica,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:${BG_PAGE};padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background-color:#ffffff;border:1px solid ${BORDER};border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background-color:${BRAND_TEAL};padding:24px 28px;">
              <p style="margin:0;font-size:20px;font-weight:700;color:#ffffff;letter-spacing:-0.02em;">Fortix Inc.</p>
              <p style="margin:6px 0 0;font-size:14px;color:${BRAND_TEAL_LIGHT};line-height:1.4;">${escapeHtml(title)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 0 4px;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%">${rows}</table>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px 24px;border-top:1px solid ${BORDER};">
              <p style="margin:0;font-size:12px;color:${TEXT_MUTED};line-height:1.5;">
                Fortix website notification &middot; Sent by ${escapeHtml(fromName)}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function wrapText(title: string, lines: Array<[string, string]>) {
  const body = lines.map(([label, value]) => `${label}: ${value}`).join("\n");
  return `${title}\n${"=".repeat(Math.min(title.length, 40))}\n\n${body}\n\n---\nFortix website notification`;
}

async function sendMail(options: {
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}) {
  if (!isEmailConfigured()) {
    console.warn("[email] SMTP not configured — skipping email notification");
    return { sent: false, reason: "smtp_not_configured" as const };
  }

  if (!transporterVerifyLogged) {
    await verifyEmailTransport();
  }

  try {
    const transporter = getTransporter();
    const info = await transporter!.sendMail({
      from: getFromAddress(),
      to: env.adminNotificationEmail,
      replyTo: options.replyTo,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
    console.log(`[email] Sent: ${options.subject}${info.messageId ? ` (${info.messageId})` : ""}`);
    return { sent: true };
  } catch (err) {
    console.error("[email] Failed to send notification:", err);
    return { sent: false, reason: "send_failed" as const };
  }
}

export async function sendContactMessageNotification(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: Date;
}) {
  const submitted = data.submittedAt.toLocaleString("en-US");
  const rows = [
    row("Name", data.name),
    row("Email", data.email),
    row("Subject", data.subject),
    row("Message", data.message),
    row("Submitted", submitted),
  ].join("");

  const textLines: Array<[string, string]> = [
    ["Name", data.name],
    ["Email", data.email],
    ["Subject", data.subject],
    ["Message", data.message],
    ["Submitted", submitted],
  ];

  return sendMail({
    subject: `Fortix Contact Form - ${data.subject}`,
    html: wrapHtml("Contact form submission", rows),
    text: wrapText("Contact form submission", textLines),
    replyTo: data.email,
  });
}

export async function sendWholesaleApplicationNotification(data: {
  companyName: string;
  contactName: string;
  role: string;
  email: string;
  phone: string;
  businessType: string;
  estimatedMonthlyVolume: string;
  categoriesOfInterest: string[];
  message: string;
  submittedAt: Date;
}) {
  const submitted = data.submittedAt.toLocaleString("en-US");
  const categories = data.categoriesOfInterest.join(", ") || "—";
  const rows = [
    row("Company", data.companyName),
    row("Contact", data.contactName),
    row("Role", data.role),
    row("Email", data.email),
    row("Phone", data.phone),
    row("Business type", data.businessType),
    row("Monthly volume", data.estimatedMonthlyVolume),
    row("Categories", categories),
    row("Message", data.message || "—"),
    row("Submitted", submitted),
  ].join("");

  const textLines: Array<[string, string]> = [
    ["Company", data.companyName],
    ["Contact", data.contactName],
    ["Role", data.role],
    ["Email", data.email],
    ["Phone", data.phone],
    ["Business type", data.businessType],
    ["Monthly volume", data.estimatedMonthlyVolume],
    ["Categories", categories],
    ["Message", data.message || "—"],
    ["Submitted", submitted],
  ];

  return sendMail({
    subject: `Fortix Wholesale Application - ${data.companyName}`,
    html: wrapHtml("Wholesale application", rows),
    text: wrapText("Wholesale application", textLines),
    replyTo: data.email,
  });
}

export function isSmtpVerified() {
  return transporterVerified;
}
