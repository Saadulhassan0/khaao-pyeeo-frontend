import express from "express";
import { rateLimit } from "express-rate-limit";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { protect, customerOnly } from "../middleware/authMiddleware.js";
import { localPhone, validPassword, passwordRule } from "../services/phone.js";
import { smsEnabled } from "./transport.js";
import { Flow } from "./models.js";
import { checkPhone, finish } from "./accounts.js";
import Session from "../models/Session.js";
import { begin, describe, issue, consume, pending, key, fail } from "./codes.js";

const router = express.Router();
router.use(
  rateLimit({
    limit: 80,
    windowMs: 15 * 60000,
    handler: (_req, res) => res.status(429).json({ message: "Too many attempts. Try later." }),
  }),
);
router.post("/change", protect, customerOnly, async (req, res) => {
  const user = await User.findById(req.user.id).select("+password");
  if (
    !user.password ||
    typeof req.body.password !== "string" ||
    !(await bcrypt.compare(req.body.password, user.password))
  )
    fail(400, "Incorrect current password.");
  if (localPhone(user.phone) === req.body.phone)
    fail(400, "This is already your contact number. Enter a different mobile number.");
  await checkPhone(req.body.phone);
  return begin(res, {
    mode: "change",
    account: user.id,
    version: user.sessionVersion,
    step: smsEnabled() ? "sms" : "email",
    profile: { email: user.email, phone: req.body.phone, originalSession: req.loginSession._id, originalEnd: +req.loginSession.expiresAt },
  });
});
router.post("/details", async (req, res) => {
  const f = await pending(req);
  if (!smsEnabled()) fail(410, "Phone verification is paused. Please sign in again.");
  if (f.step !== "details" || f.mode !== "existing") fail(409, "Please start verification again.");
  // The server selects the saved number from the authenticated verification flow.
  const useSaved = req.body.useSaved === true;
  if (useSaved && (!f.profile.phone || req.body.phone !== undefined))
    fail(400, "Select your saved mobile or enter a valid number.");
  const phone = useSaved ? f.profile.phone : req.body.phone;
  await checkPhone(phone, f.account);
  const profile = { ...f.profile, phone };
  if (profile.needsPassword) {
    if (!validPassword(req.body.password)) fail(400, passwordRule);
    profile.password = await bcrypt.hash(req.body.password, 12);
  }
  const flow = await Flow.findOneAndUpdate(
    { _id: f.id, step: "details", challenge: f.challenge },
    { $set: { profile, step: "sms", challenge: key() } },
    { returnDocument: "after" },
  );
  if (!flow) fail(409, "Please sign in again.");
  return res.json(await issue(flow, req.body.ticket));
});
async function checkOrigin(flow) {
  if (flow.mode !== "change") return;
  const now = new Date();
  const active = await Session.exists({
    _id: flow.profile.originalSession, account: flow.account, version: flow.version,
    idleUntil: { $gt: now }, expiresAt: { $gt: now },
  });
  if (!active) fail(401, "Sign in again.");
}
router.post("/resend", async (req, res) => {
  const f = await pending(req);
  await checkOrigin(f);
  if (!["sms", "email"].includes(f.step)) fail(400, "Provide your mobile number first.");
  return res.json(await issue(f, req.body.ticket));
});
router.post("/confirm", async (req, res) => {
  const f = await pending(req);
  await checkOrigin(f);
  if (!["sms", "email"].includes(f.step)) fail(400, "Check your verification step.");
  let next = null;
  if (f.step === "email") {
    if (f.mode === "new" && smsEnabled()) next = "sms";
    if (f.mode === "existing" && smsEnabled())
      next = "details";
  }
  const result = await consume(f, req.body.code, next);
  if (next === "details") return res.json(describe(result, req.body.ticket));
  if (next) return res.json(await issue(result, req.body.ticket));
  return finish(res, result);
});
export default router;
