import { randomBytes, randomInt, createHmac, timingSafeEqual } from "node:crypto";
import { Flow, Quota } from "./models.js";
import { transport, smsEnabled } from "./transport.js";
export const key = () => randomBytes(32).toString("hex");
const digest = (...values) =>
  createHmac("sha256", process.env.JWT_SECRET).update(JSON.stringify(values)).digest("hex");
export const fail = (status, message) => {
  throw Object.assign(new Error(message), { status });
};
const timeout = "Verification session expired. Start again.";
export async function pending(req) {
  const token = req.body?.ticket;
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) fail(400, timeout);
  const flow = await Flow.findOne({ _id: digest(token), until: { $gt: new Date() } });
  if (!flow || (["sms", "details"].includes(flow.step) && !smsEnabled())) fail(410, timeout);
  req.auditAccountId = flow.account;
  return flow;
}
const target = (f) => (f.step === "sms" ? f.profile.phone : f.profile.email);
export function describe(f, ticket, message = "") {
  return {
    pending: true,
    requiresSms: smsEnabled(),
    ticket,
    step: f.step,
    mode: f.mode,
    needsPassword: !!f.profile.needsPassword,
    savedMobile: f.mode === "existing" && f.step === "details" && f.profile.phone
      ? "03•• ••• " + f.profile.phone.slice(-4)
      : undefined,
    destination:
      f.step === "sms"
        ? "03•• ••• " + f.profile.phone.slice(-4)
        : f.profile.email.replace(/^(.).*@/, "$1•••@"),
    remaining: Math.max(0, f.expires?.getTime() - Date.now() || 0),
    sent: f.ready,
    message,
  };
}
async function count(scope, seconds, limit) {
  const bucket = Math.floor(Date.now() / 1000 / seconds);
  const q = await Quota.findOneAndUpdate(
    { _id: digest(scope, seconds, bucket) },
    { $inc: { hits: 1 }, $setOnInsert: { until: new Date((bucket + 2) * seconds * 1000) } },
    { upsert: true, returnDocument: "after" },
  );
  return q.hits <= limit;
}
async function reserve(dst) {
  const id = digest("cooldown", dst),
    now = Date.now();
  try {
    await Quota.findOneAndUpdate(
      { _id: id, until: { $lte: new Date(now) } },
      { $set: { until: new Date(now + 60000) } },
      { upsert: true },
    );
  } catch (e) {
    if (e.code === 11000) {
      const held = await Quota.findById(id);
      return Math.max(1, (held?.until?.getTime() || Date.now() + 60000) - Date.now());
    }
    throw e;
  }
  return 0;
}
export async function issue(flow, ticket) {
  const dst = target(flow);
  if (flow.expires > Date.now())
    return describe(flow, ticket, "Wait for the countdown before requesting a new code.");
  const cooldown = await reserve(dst);
  if (cooldown)
    return {
      ...describe(
        flow,
        ticket,
        "A code was recently requested. Use the original tab or wait before retrying.",
      ),
      remaining: cooldown,
    };
  const allowed =
    (await count(dst, 3600, 6)) &&
    (await count(dst, 86400, 15)) &&
    (!flow.account || (await count(String(flow.account), 3600, 10))) &&
    (flow.step !== "sms" ||
      (await count("global-sms", 86400, Number(process.env.SMS_DAILY_LIMIT || 200))));
  if (!allowed) return describe(flow, ticket, "Send limit reached. Please try later.");
  const challenge = key(),
    code = String(randomInt(100000, 1000000));
  const signature = digest(flow._id, challenge, flow.step, dst, code);
  const current = await Flow.findOneAndUpdate(
    { _id: flow._id, step: flow.step, challenge: flow.challenge, until: { $gt: new Date() } },
    {
      $set: { challenge, signature, expires: new Date(Date.now() + 60000), tries: 0, ready: false },
    },
    { returnDocument: "after" },
  );
  if (!current) fail(409, "This step has changed. Start again.");
  let ok = false;
  try {
    ok = await transport.send(current.step, dst, code, current.mode);
  } catch {
    ok = false;
  }
  if (ok) {
    await Flow.updateOne({ _id: current.id, challenge }, { $set: { ready: true } });
    current.ready = true;
  }
  return describe(
    current,
    ticket,
    ok
      ? ""
      : flow.step === "sms"
        ? "SMS unavailable. Check the number or contact support."
        : "Email unavailable. Check the address or contact support.",
  );
}
export async function begin(res, values, status = 200) {
  const ticket = key();
  const flow = await Flow.create({
    ...values,
    _id: digest(ticket),
    challenge: key(),
    ready: false,
    until: new Date(Date.now() + 30 * 60000),
  });
  const data = values.step === "details" ? describe(flow, ticket) : await issue(flow, ticket);
  return res.status(status).json(data);
}
export async function consume(flow, code, nextStep) {
  if (!flow.ready || flow.expires <= Date.now())
    fail(400, "Code unavailable or expired. Request another code.");
  const updated = await Flow.findOneAndUpdate(
    {
      _id: flow.id,
      challenge: flow.challenge,
      ready: true,
      tries: { $lt: 5 },
      expires: { $gt: new Date() },
      until: { $gt: new Date() },
    },
    { $inc: { tries: 1 } },
    { returnDocument: "after" },
  );
  if (!updated) fail(400, "Code expired or attempts exhausted. Request a new code.");
  if (
    typeof code !== "string" ||
    !/^\d{6}$/.test(code) ||
    !timingSafeEqual(
      Buffer.from(updated.signature),
      Buffer.from(digest(flow.id, flow.challenge, flow.step, target(flow), code)),
    )
  )
    fail(
      400,
      updated.tries >= 5
        ? "Attempt limit reached. Wait for a new code."
        : "Incorrect code. Please try again.",
    );
  const filter = {
    _id: flow.id,
    challenge: flow.challenge,
    ready: true,
    expires: { $gt: new Date() },
    until: { $gt: new Date() },
  };
  const consumed = nextStep
    ? await Flow.findOneAndUpdate(
        filter,
        {
          $set: { step: nextStep, ready: false, challenge: key() },
          $unset: { signature: 1, expires: 1 },
        },
        { returnDocument: "after" },
      )
    : await Flow.findOneAndDelete(filter);
  if (!consumed) fail(409, "This code is no longer valid.");
  return consumed;
}
