import nodemailer from "nodemailer";
import EmailSetting from "../models/EmailSetting.js";
import { decryptSecret } from "../utils/secretEncryption.js";

export const usingBrevo = () => Boolean(process.env.BREVO_API_KEY?.trim());

async function sendViaBrevo({ to, subject, text, html }) {
  const email = process.env.BREVO_SENDER_EMAIL?.trim();
  if (!email) throw new Error("Set BREVO_SENDER_EMAIL");
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    signal: AbortSignal.timeout(12000),
    headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      sender: { email, name: process.env.BREVO_SENDER_NAME || "Khao Piyo" },
      to: [{ email: to }],
      subject,
      textContent: text || undefined,
      htmlContent: html || undefined,
    }),
  });
  if (!response.ok) throw new Error("Email provider HTTP " + response.status);
  return true;
}

const createConfiguredTransporter = async () => {
  const settings = await EmailSetting.findOne({ key: "primary" }).select("+encryptedPassword");

  if (!settings || !settings.enabled) {
    return null;
  }

  if (
    !settings.host ||
    !settings.username ||
    !settings.encryptedPassword ||
    !settings.senderEmail
  ) {
    throw new Error("SMTP settings are incomplete.");
  }

  const password = decryptSecret(settings.encryptedPassword);

  const transporter = nodemailer.createTransport({
    connectionTimeout: 12000,
    greetingTimeout: 10000,
    socketTimeout: 30000,
    host: settings.host,
    port: settings.port,
    secure: settings.secure,
    auth: {
      user: settings.username,
      pass: password,
    },
  });

  return { settings, transporter };
};

export const sendNotificationEmail = async ({ to, subject, text, html, attachments }) => {
  let transporter;

  try {
    if (!to || !subject || (!text && !html)) {
      return false;
    }

    if (usingBrevo()) return await sendViaBrevo({ to, subject, text, html });
    const configured = await createConfiguredTransporter();

    if (!configured) {
      return false;
    }

    const { settings } = configured;
    transporter = configured.transporter;

    await transporter.sendMail({
      from: {
        name: settings.senderName || "KHAAO PYEEO",
        address: settings.senderEmail,
      },
      to,
      subject,
      text,
      html,
      attachments,
    });

    return true;
  } catch (error) {
    console.error("Notification email failed:", error.message);
    return false;
  } finally {
    if (transporter) {
      transporter.close();
    }
  }
};

export const sendStatusEmail = ({ user, subject, message }) => {
  if (!user?.email || !subject || !message) {
    return Promise.resolve(false);
  }

  const name = user.name || "there";

  return sendNotificationEmail({
    to: user.email,
    subject,
    text: `Hello ${name},\n\n${message}\n\nKHAAO PYEEO`,
  });
};
