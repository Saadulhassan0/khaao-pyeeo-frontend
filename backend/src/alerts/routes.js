import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { Alert, Job, Options, topics, signals, whatsappEnabled, configured } from "./store.js";
import { number } from "./worker.js";
import Website from "../models/WebsiteSetting.js";
const router = express.Router();
router.use(protect);
router.get("/", async (req, res) => {
  const filter = { recipient: req.user._id };
  const offset = Math.max(0, parseInt(req.query.offset) || 0);
  const [items, unread] = await Promise.all([
    Alert.find(filter).sort({ createdAt: -1, _id: -1 }).skip(offset).limit(30).lean(),
    Alert.countDocuments({ ...filter, read: false }),
  ]);
  res.json({ items, unread });
});
router.patch("/:id/read", async (req, res) => {
  const filter = { recipient: req.user._id, read: false };
  if (req.params.id !== "all") filter._id = req.params.id;
  await Alert.updateMany(filter, { read: true });
  signals.emit(String(req.user._id));
  res.json({ success: true });
});
router.get("/events", (req, res) => {
  const key = String(req.user._id);
  res.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    "X-Accel-Buffering": "no",
  });
  res.flushHeaders();
  const push = () => res.write("data: update\n\n");
  signals.on(key, push);
  push();
  const heartbeat = setInterval(() => res.write(": ping\n\n"), 25000);
  const finish = setTimeout(() => res.end(), Math.min(300000, req.loginSession.idleUntil - Date.now()));
  res.on("close", () => {
    clearInterval(heartbeat);
    clearTimeout(finish);
    signals.off(key, push);
  });
});
router.get("/settings", adminOnly, async (req, res) => {
  const options = (await Options.findOne({ key: "main" })) || new Options();
  const jobs = await Job.find({}, "title channel state lastError createdAt attempts")
    .sort({ createdAt: -1 })
    .limit(15)
    .lean();
  const site = await Website.findOne({ key: "public" }, "whatsapp").lean();
  res.json({
    options: { email: options.email, whatsapp: whatsappEnabled(options), topics: options.topics },
    topics, jobs, configured: configured(), numberReady: /^[1-9]\d{7,14}$/.test(number(site?.whatsapp)),
  });
});
router.put("/settings", adminOnly, async (req, res) => {
  const b = req.body || {};
  const changes = {};
  if (typeof b.email === "boolean") changes.email = b.email;
  if (Array.isArray(b.topics)) changes.topics = topics.filter((t) => b.topics.includes(t));
  if (typeof b.whatsapp === "boolean") {
    changes.whatsapp = b.whatsapp;
    if (!b.whatsapp) changes.whatsappSince = null;
    else if (!(await Options.exists({ key: "main", whatsapp: true, whatsappSince: { $type: "date" } })))
      changes.whatsappSince = new Date();
  }
  const options = await Options.findOneAndUpdate(
    { key: "main" }, { $set: changes }, { upsert: true, returnDocument: "after" },
  );
  res.json({ options: { email: options.email, whatsapp: whatsappEnabled(options), topics: options.topics } });
});
router.post("/test", adminOnly, async (req, res) => {
  const settings = await Website.findOne({ key: "public" }, "whatsapp");
  if (
    !configured() ||
    !/^[1-9]\d{7,14}$/.test(number(settings?.whatsapp)) ||
    !whatsappEnabled(await Options.findOne({ key: "main" }).lean())
  )
    return res
      .status(400)
      .json({ message: "Save a WhatsApp number and enable the configured channel first." });
  await Job.create({
    channel: "whatsapp",
    title: "Test",
    path: "/admin/settings",
    values: [
      "TEST",
      "Administrator",
      "Test",
      "Admin",
      "Business",
      "1",
      "Test",
      "Test notification",
      "None",
      "Settings",
    ],
  });
  res.json({ success: true });
});
export default router;
