import { usingBrevo, sendNotificationEmail } from "../services/emailService.js";
import nodemailer from "nodemailer";
import EmailSetting from "../models/EmailSetting.js";
import { encryptSecret, decryptSecret } from "../utils/secretEncryption.js";

const safeSettings = (settings) => ({
  viaApi: usingBrevo(),
  enabled: settings.enabled,
  senderName: settings.senderName,
  senderEmail: settings.senderEmail,
  host: settings.host,
  port: settings.port,
  secure: settings.secure,
  username: settings.username,
  hasPassword: Boolean(settings.encryptedPassword),
});

const getOrCreateSettings = async () => {
  return EmailSetting.findOneAndUpdate(
    { key: "primary" },
    { $setOnInsert: { key: "primary" } },
    { returnDocument: "after", upsert: true, setDefaultsOnInsert: true },
  ).select("+encryptedPassword");
};

export const getEmailSettings = async (req, res) => {
  try {
    const settings = await getOrCreateSettings();

    return res.json({
      success: true,
      data: safeSettings(settings),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Could not load email settings.",
    });
  }
};

export const saveEmailSettings = async (req, res) => {
  try {
    const { enabled, senderName, senderEmail, host, port, secure, username, password } = req.body;

    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !senderName?.trim() ||
      !validEmail.test(senderEmail || "") ||
      !host?.trim() ||
      !Number.isInteger(Number(port)) ||
      Number(port) < 1 ||
      Number(port) > 65535
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid sender and SMTP settings.",
      });
    }

    const settings = await getOrCreateSettings();

    settings.enabled = Boolean(enabled);
    settings.senderName = senderName.trim();
    settings.senderEmail = senderEmail.trim().toLowerCase();
    settings.host = host.trim();
    settings.port = Number(port);
    settings.secure = Boolean(secure);
    settings.username = (username || "").trim();

    if (password) {
      settings.encryptedPassword = encryptSecret(password);
    }

    if (settings.enabled && !settings.encryptedPassword) {
      return res.status(400).json({
        success: false,
        message: "Add an SMTP password before enabling email.",
      });
    }

    await settings.save();

    return res.json({
      success: true,
      message: "Email settings saved.",
      data: safeSettings(settings),
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Could not save email settings.",
    });
  }
};

export const testEmailSettings = async (req, res) => {
  let transporter;

  try {
    const recipient = String(req.body.recipient || "").trim();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!validEmail.test(recipient)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid test recipient email.",
      });
    }

    if (usingBrevo()) {
      const sent = await sendNotificationEmail({
        to: recipient, subject: "Khao Piyo email test", text: "Email delivery is working.",
      });
      return res.status(sent ? 200 : 400).json({
        success: sent, message: sent ? "Test accepted by Brevo." : "Check your Brevo key and verified sender.",
      });
    }

    const settings = await EmailSetting.findOne({ key: "primary" }).select("+encryptedPassword");

    if (!settings?.enabled || !settings.username || !settings.encryptedPassword) {
      return res.status(400).json({
        success: false,
        message: "Save and enable complete SMTP settings first.",
      });
    }

    transporter = nodemailer.createTransport({
      host: settings.host,
      port: settings.port,
      secure: settings.secure,
      auth: {
        user: settings.username,
        pass: decryptSecret(settings.encryptedPassword),
      },
    });

    await transporter.verify();

    await transporter.sendMail({
      from: {
        name: settings.senderName,
        address: settings.senderEmail,
      },
      to: recipient,
      subject: "KHAAO PYEEO email configuration test",
      text: "Your KHAAO PYEEO email notification settings are working.",
    });

    return res.json({
      success: true,
      message: "Test email sent successfully.",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Email test failed. Check the SMTP settings and credentials.",
    });
  } finally {
    transporter?.close();
  }
};
