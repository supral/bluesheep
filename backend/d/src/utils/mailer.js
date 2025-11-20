// src/utils/mailer.js
import nodemailer from "nodemailer";
import { env } from "../config/env.js";

/**
 * ─────────────────────────────
 * MAILER DISABLED (DEV MODE)
 * ─────────────────────────────
 * This version does NOT send or verify SMTP.
 * All sendMail() calls will log to console and resolve safely.
 */

const MAILER_ENABLED = false; // <-- set to true only when you want real emails

let transporter;

if (MAILER_ENABLED) {
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: env.SMTP_USER && env.SMTP_PASS
      ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
      : undefined,
  });

  if (env.NODE_ENV !== "production") {
    console.log(`[mailer] Using ${env.SMTP_HOST}:${env.SMTP_PORT} user=${env.SMTP_USER ? "(set)" : "(none)"}`);
    transporter.verify()
      .then(() => console.log("[mailer] SMTP connection OK"))
      .catch(err => console.error("[mailer] SMTP verify failed:", err?.message || err));
  }
} else {
  console.log("[mailer] ⚠️ MAILER DISABLED — all sendMail calls will be no-op.");
  transporter = {
    sendMail: async (options) => {
      console.log("[mailer noop] Simulated email:", {
        to: options.to,
        subject: options.subject,
      });
      return Promise.resolve({ accepted: [], rejected: [], messageId: "noop" });
    },
  };
}

export async function sendMail({ to, subject, html, text }) {
  if (!to || !subject || (!html && !text)) {
    throw new Error("sendMail: 'to', 'subject', and ('html' or 'text') are required");
  }

  return transporter.sendMail({
    from: env.SMTP_FROM || "no-reply@example.com",
    to,
    subject,
    text,
    html,
  });
}
