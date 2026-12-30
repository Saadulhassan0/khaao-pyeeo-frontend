import nodemailer from "nodemailer";
import { sendNotificationEmail } from "../services/emailService.js";

// Explicit opt-in only. Credentials alone must never activate paid messages.
export const smsEnabled = () => process.env.SMS_VERIFICATION_ENABLED === "true";

async function sms(phone, body) {
  const {
    TWILIO_ACCOUNT_SID: sid,
    TWILIO_AUTH_TOKEN: token,
    TWILIO_FROM: from,
    TWILIO_MESSAGING_SERVICE_SID: service,
  } = process.env;
  if (!sid || !token || !(from || service)) return false;
  const fields = { To: "+92" + phone.slice(1), Body: body, ValidityPeriod: "60" };
  if (service) fields.MessagingServiceSid = service;
  else fields.From = from;
  const result = await fetch(
    "https://api.twilio.com/2010-04-01/Accounts/" + encodeURIComponent(sid) + "/Messages.json",
    {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers: { Authorization: "Basic " + Buffer.from(sid + ":" + token).toString("base64") },
      body: new URLSearchParams(fields),
    },
  );
  if (!result.ok) return false;
  const data = await result.json();
  return !!data.sid && !["failed", "undelivered", "canceled"].includes(data.status);
}

export const transport = {
  async send(channel, to, code, mode) {
    const text = "Your Khao Piyo code is " + code + ". It expires in 60 seconds. Do not share it.";
    if (channel === "sms") return smsEnabled() && sms(to, text);
    const { ADMIN_SMTP_USER: user, ADMIN_SMTP_PASSWORD: pass } = process.env;
    if (mode === "admin" && user && pass && !process.env.BREVO_API_KEY?.trim()) {
      const mail = nodemailer.createTransport({
        service: "gmail",
        auth: { user, pass },
        connectionTimeout: 10000,
        socketTimeout: 15000,
      });
      try {
        await mail.sendMail({ from: user, to, subject: "Khao Piyo admin sign-in", text });
        return true;
      } finally {
        mail.close();
      }
    }
    const action = mode === "change" ? "change your contact number" : mode === "new" ? "register an account" : "sign in";
    return sendNotificationEmail({
      to,
      subject: "Khao Piyo — verify your email",
      text:
        "Your email was used to " +
        action +
        " on Khao Piyo.\n\n" +
        text +
        "\n\nIf this was not you, ignore the code and review your account security.",
    });
  },
};
