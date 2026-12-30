import { Options, Job, whatsappEnabled, configured } from "./store.js";
import Website from "../models/WebsiteSetting.js";
import { deliverEmail } from "./mail.js";
import { staffAlert } from "./publish.js";

export function number(value) {
  const digits = String(value || "").replace(/\D/g, "").replace(/^00/, "").replace(/^(3\d{9})$/, "92$1");
  return /^03\d{9}$/.test(digits) ? "92" + digits.slice(1) : digits;
}
const clean = (s) => String(s).replace(/\s+/g, " ").trim() || "—";

export async function whatsapp(job) {
  const site = await Website.findOne({ key: "public" }, "whatsapp").lean();
  const to = number(site?.whatsapp);
  if (!configured() || !/^[1-9]\d{7,14}$/.test(to)) throw Error("Configuration missing");
  const {
    WA_ACCESS_TOKEN,
    WA_PHONE_NUMBER_ID,
    WA_GRAPH_VERSION,
    WA_TEMPLATE_NAME,
    WA_LANGUAGE,
    FRONTEND_URL,
  } = process.env;
  const values = [...job.values];
  values[9] = (FRONTEND_URL || "").replace(/\/$/, "") + job.path;
  const response = await fetch(
    "https://graph.facebook.com/" + WA_GRAPH_VERSION + "/" + WA_PHONE_NUMBER_ID + "/messages",
    {
      method: "POST",
      signal: AbortSignal.timeout(12000),
      headers: { Authorization: "Bearer " + WA_ACCESS_TOKEN, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: WA_TEMPLATE_NAME,
          language: { code: WA_LANGUAGE || "en_US" },
          components: [
            {
              type: "body",
              parameters: values.map((s, i) => ({
                type: "text",
                text: clean(s).slice(0, i === 7 ? 302 : i === 8 ? 150 : i === 9 ? 145 : 38),
              })),
            },
          ],
        },
      }),
    },
  );
  if (!response.ok) throw Error("Provider HTTP " + response.status);
}
async function send(job) {
  const opts = await Options.findOne({ key: "main" }).lean();
  if (job.channel === "whatsapp") {
    if (!whatsappEnabled(opts) || job.createdAt < opts.whatsappSince ||
        !configured() || (job.topic && !opts.topics.includes(job.topic))) return "disabled";
    await whatsapp(job);
  } else {
    if (!job.adminId && !job.security && opts?.email === false) return "disabled";
    if (!(await deliverEmail(job))) return "disabled";
  }
  return "submitted";
}
export async function processOne() {
  const job = await Job.findOneAndUpdate(
    { state: "pending", due: { $lte: new Date() } },
    { $set: { due: new Date(Date.now() + 180000) }, $inc: { attempts: 1 } },
    { sort: { due: 1 }, returnDocument: "after" },
  );
  if (!job) return false;
  try {
    job.state = await send(job);
    job.lastError = "";
  } catch (e) {
    job.lastError = /^(Provider HTTP \d+|Configuration missing|Check SMTP settings)$/.test(
      e.message,
    )
      ? e.message
      : "Notification could not be sent";
    job.due = new Date(Date.now() + 30000 * 2 ** job.attempts);
    if (job.attempts >= 4) {
      job.state = "failed";
      await staffAlert(
        "Notification failed",
        job.channel + " · " + job.title + " · " + job.lastError,
        "/admin/settings",
        "system",
        { mail: false },
      );
    }
  }
  if (job.state !== "pending") {
    job.purge = new Date(Date.now() + 14 * 86400000);
    job.message = undefined;
    job.email = undefined;
    job.chat = undefined;
    job.values = [];
  }
  await job.save();
  return true;
}
export function startJobs() {
  let running = false;
  setInterval(async () => {
    if (running) return;
    running = true;
    try {
      for (let i = 0; i < 8; i++) {
        if (!(await processOne())) break;
      }
    } catch (e) {
      console.error("Queue unavailable", e.name);
    } finally {
      running = false;
    }
  }, 1200).unref();
}
