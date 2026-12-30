import { publish, staffAlert } from "./publish.js";

const adminPages = {
  categories: ["Category", "categories"],
  food: ["Food item", "food-items"],
  plans: ["Plan", "plans"],
  menus: ["Menu", "menus"],
  orders: ["Booking", "bookings"],
  deliveries: ["Delivery", "deliveries"],
  payments: ["Payment", "payments"],
  subscriptions: ["Subscription", "subscriptions"],
  "subscription-requests": ["Subscription request", "subscriptions"],
  "customization-requests": ["Customization request", "customization"],
  complaints: ["Complaint", "complaints"],
  "admin/discount-tiers": ["Discount tier", "discounts"],
  "admin/website-settings": ["Website settings", "settings"],
  "admin/email-settings": ["SMTP settings", "settings"],
  "alerts/settings": ["Notification settings", "settings"],
  "alerts/test": ["WhatsApp test", "settings"],
};
const accountActions = {
  "auth/login": "Password sign-in successful",
  "auth/google": "Google sign-in successful",
  "auth/logout": "Signed out",
  "auth/change-password": "Password changed",
  "auth/reset-password": "Password reset completed",
  "auth/verify-email": "Email verified",
  "auth/resend-verification": "Verification email requested",
  "auth/me": "Profile updated",
  "corporate/profile": "Corporate profile updated",
};
const warning = "If you did not do this, reset your password and review account access.";
function device(req) {
  const ua = req.get("user-agent") || "";
  return (
    [
      ua.match(/Android|iPhone|iPad|Windows|Macintosh|Linux/i)?.[0],
      ua.match(/Edg|Firefox|Chrome|Safari/i)?.[0],
    ]
      .filter(Boolean)
      .join(" · ") || "Unknown device"
  );
}
async function accountEvent(req, res, body, key, title) {
  if (body.pending || (key === "auth/google" && !body.token)) return;
  if (key === "auth/verify-email" && !res.locals.verified) return;
  const actor = res.locals.account || req.user || body.user;
  if (!actor) return;
  if (res.locals.linked) title = "Google account linked and signed in";
  const detail = title + " · " + device(req) + "\n" + warning;
  const identity = actor.name + " · " + actor.email;
  if (actor.role === "admin")
    return staffAlert(title, identity + "\n" + detail, "/admin", "security");
  await Promise.all([
    publish({ customer: actor, kind: "account", title, message: detail, security: true }),
    staffAlert(
      "Customer activity · " + title,
      identity + "\n" + device(req),
      actor.accountType === "corporate" ? "/admin/corporates" : "/admin/customers",
      "account",
    ),
  ]);
}
async function record(req, res, body, path) {
  if (res.locals.securityTitle) return accountEvent(req, res, body, path, res.locals.securityTitle);
  if (accountActions[path]) return accountEvent(req, res, body, path, accountActions[path]);
  const actor = req.user;
  if (actor?.role !== "admin") return;
  const parts = path.split("/");
  const key = ["admin", "alerts"].includes(parts[0]) ? parts.slice(0, 2).join("/") : parts[0];
  const page = adminPages[key];
  if (!page) return;
  const [item, section] = page;
  const row =
    body.menu ||
    body.plan ||
    body.foodItem ||
    body.category ||
    body.payment ||
    body.data ||
    body.order ||
    body.subscription ||
    {};
  const id = row._id || req.params?.id;
  const name = res.locals.recordName || row.name || row.reference || row.bookingReference;
  const result = [row.status, row.verificationStatus].find(
    (v) => typeof v === "string" && /^[a-z_ ]{1,32}$/i.test(v),
  );
  let action = { POST: "created", DELETE: "deleted", PATCH: "updated", PUT: "updated" }[req.method];
  if (path.endsWith("/test")) action = path === "alerts/test" ? "queued" : "sent";
  if (path === "deliveries/generate") action = "generation completed";
  if (path === "subscriptions/expire") action = "expiry check completed";
  if (key === "complaints" && req.body?.adminResponse) action = "reply saved";
  const title = item + " " + action + (result ? " · " + result : "");
  const info = [
    name && String(name).slice(0, 120),
    id && "Record " + id,
    row.created != null && "Created " + row.created,
    row.expired != null && "Expired " + row.expired,
    "Admin account: " + actor.name + " · " + actor.email,
    device(req),
    warning,
  ]
    .filter(Boolean)
    .join("\n");
  const link = "/admin/" + section + (id && req.method !== "DELETE" ? "?record=" + id : "");
  await staffAlert(title, info, link, "activity");
}

// Only successful application writes are reported. Never copy the request body into an alert.
export function activity(req, res, next) {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) return next();
  const path = req.path.replace(/^\/|\/$/g, "").toLowerCase();
  const json = res.json.bind(res);
  res.json = (body) => {
    res.json = json;
    if (
      res.locals.unchanged ||
      res.statusCode < 200 ||
      res.statusCode >= 300 ||
      !body ||
      body.success === false
    )
      return json(body);
    return record(req, res, body, path)
      .catch((err) => console.error("Activity recording failed", err.name))
      .then(() => json(body));
  };
  next();
}
