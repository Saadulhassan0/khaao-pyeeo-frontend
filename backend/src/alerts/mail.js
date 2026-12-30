import User from "../models/User.js";
import { sendNotificationEmail, usingBrevo } from "../services/emailService.js";
import Website from "../models/WebsiteSetting.js";
const DEFAULT_HEADER = "Account notification";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const stamp = new Intl.DateTimeFormat("en-PK", {
  timeZone: "Asia/Karachi",
  dateStyle: "medium",
  timeStyle: "short",
});
function button(url, label) {
  return (
    '<a style="display:inline-block;background:#843f23;color:#fff;padding:12px 16px;margin:8px 6px 0 0;border-radius:9px;text-decoration:none;font-weight:bold" href="' +
    escape(url) +
    '">' +
    escape(label) +
    "</a>"
  );
}
export function formatMail(job, logo = false, businessName = "") {
  const heading = businessName?.trim() || DEFAULT_HEADER;
  const base = (process.env.FRONTEND_URL || "").replace(/\/$/, "");
  const url = base + job.path;
  const phone = String(job.chat || "")
    .replace(/\D/g, "")
    .replace(/^0(?=3)/, "92");
  const chat = /^[1-9]\d{7,14}$/.test(phone) ? "https://wa.me/" + phone : "";
  const date = stamp.format(job.createdAt || new Date()) + " PKT";
  const body = escape(job.message).replace(/\n/g, "<br>");
  const label = job.action || (job.adminId ? "Open admin dashboard" : "View in dashboard");
  const links = base ? button(url, label) : "";
  const html =
    '<div style="font:16px/1.55 Arial,sans-serif;color:#492517;background:#fff5e8;padding:16px;max-width:560px;margin:auto;overflow-wrap:anywhere">' +
    '<div style="background:#843f23;color:#fff;padding:16px;border-radius:12px">' +
    (logo
      ? '<img src="cid:kp-logo" width="44" height="44" alt="" style="vertical-align:middle;border-radius:50%;margin-right:12px">'
      : "") +
    '<strong style="font-size:20px;letter-spacing:2px">' +
    escape(heading) +
    "</strong></div>" +
    '<div style="padding:16px;background:white;border-radius:12px;margin-top:12px"><span style="font-size:13px;color:#73503f">' +
    escape(date) +
    '</span><h2 style="font-size:21px">' +
    escape(job.title) +
    "</h2><p>" +
    body +
    "</p>" +
    links +
    (chat ? button(chat, "Chat with customer on WhatsApp") : "") +
    "</div></div>";
  return {
    html,
    text: [heading, date, job.title, job.message, base && url, chat].filter(Boolean).join("\n"),
  };
}
export async function deliverEmail(job) {
  // Resolve again before each attempt, so revoked staff never receive pending customer data.
  const to = job.adminId
    ? (await User.findOne({ _id: job.adminId, role: "admin", isActive: true }, "email").lean())
        ?.email
    : job.email;
  if (!to) return false;
  const site = await Website.findOne({ key: "public" }, "businessName landing.logo").lean();
  const logo = site?.landing?.logo;
  const parts = !usingBrevo() &&
    typeof logo === "string" &&
    logo.match(/^data:image\/(webp|png|jpeg);base64,([a-zA-Z0-9+/=]+)$/);
  const attachments = parts
    ? [{ filename: "logo." + parts[1], content: Buffer.from(parts[2], "base64"), cid: "kp-logo" }]
    : [];
  if (
    !(await sendNotificationEmail({
      to,
      subject: job.title,
      ...formatMail(job, !!parts, site?.businessName),
      attachments,
    }))
  )
    throw Error("Check SMTP settings");
  return true;
}
