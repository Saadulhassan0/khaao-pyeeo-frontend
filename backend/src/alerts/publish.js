import { Alert, Job, Options, signals, whatsappEnabled, configured } from "./store.js";
import User from "../models/User.js";

export async function saveAlerts(entries) {
  if (!entries.length) return;
  await Alert.insertMany(entries);
  for (const e of entries) signals.emit(String(e.recipient));
}

export async function staffAlert(title, message, path, kind = "system", options = {}) {
  const admins = await User.find({ role: "admin", isActive: true }, "_id").lean();
  if (!admins.length) return;
  const events = admins.map((a) => ({ recipient: a._id, title, message, path, kind }));
  const tasks = [saveAlerts(events)];
  if (options.mail !== false)
    tasks.push(
      Job.insertMany(
        admins.map((a) => ({
          channel: "email",
          adminId: a._id,
          title,
          message,
          path,
          chat: options.chat,
          action: options.action,
        })),
      ),
    );
  await Promise.all(tasks);
}

function staffCopy(kind, details, user, title, message) {
  const profile = [
    user.name,
    user.accountType,
    user.email,
    user.phone,
    user.corporateProfile?.companyName,
  ]
    .filter(Boolean)
    .join(" · ");
  const names = {
    registration: "New " + user.accountType + " registration",
    customization: "New Customization Request Received",
    complaints: "New complaint received",
    bookings: "New booking received",
    payments: "New payment proof submitted",
    subscriptions: "New subscription request",
  };
  const subject =
    title === "Complaint reply" || title === "Subscription expired" ? title : names[kind] || title;
  const receipt =
    kind === "customization"
      ? [
          "Request ID: " + (details.reference || details.id),
          "Customer: " + user.name,
          "Phone: " + user.phone,
          "Email: " + user.email,
          "Account: " + user.accountType,
          details.companyName && "Company: " + details.companyName,
          "Duration: " + details.duration,
          "People: " + details.headcount,
          "Status: Pending review · Awaiting quotation",
          "Weekday meals",
          ...details.mealSchedule.map(
            (m) => m.day + " — " + (m.description || "Catalog selection"),
          ),
          "Delivery address: " + details.deliveryAddress,
          "Instructions: " + (details.customerNotes || "None"),
        ]
          .filter(Boolean)
          .join("\n")
      : [
          profile,
          message,
          details?.description,
          details?.deliveryAddress && "Delivery address: " + details.deliveryAddress,
          details?.customerNotes && "Instructions: " + details.customerNotes,
        ]
          .filter(Boolean)
          .join("\n");
  return { subject, receipt };
}

// The queue carries a message, never a cached administrator phone number.
export async function publish({
  customer,
  kind,
  title,
  message,
  staff = false,
  id,
  details,
  mail = true,
  security = false,
  customerAlert = true,
}) {
  try {
    const [user, options] = await Promise.all([
      customer?.email
        ? customer
        : User.findById(customer, "name phone email role accountType corporateProfile").lean(),
      Options.findOne({ key: "main" }).lean(),
    ]);
    if (!user || user.role === "admin") return;
    const corp = user.accountType === "corporate";
    const prefix = corp ? "/corporate" : "/customer";
    const pages = {
      customization: corp ? "/customize" : "/customization",
      subscriptions: corp ? "/subscriptions" : "/subscription",
      complaints: "/complaints",
      deliveries: "/schedule",
    };
    const query = id ? "?record=" + id : "";
    const path =
      prefix +
      (["registration", "account"].includes(kind) ? "" : pages[kind] || pages.subscriptions) +
      query;
    const admin =
      "/admin/" + (kind === "registration" ? (corp ? "corporates" : "customers") : kind) + query;
    const jobs = [],
      tasks = [];
    if (customerAlert)
      tasks.push(saveAlerts([{ recipient: user._id || user.id, title, message, path, kind }]));
    if (mail && customerAlert && (security || options?.email !== false))
      jobs.push({ channel: "email", email: user.email, security, title, message, path });
    if (staff) {
      const { subject, receipt } = staffCopy(kind, details, user, title, message);
      tasks.push(
        staffAlert(subject, receipt, admin, kind, {
          chat: user.phone,
          action: kind === "customization" ? "Review customization request" : "Review in dashboard",
        }),
      );
      if (whatsappEnabled(options) && configured() && options.topics.includes(kind)) {
        const values = [
          details?.reference || String(id || user._id || user.id),
          user.name,
          user.phone,
          user.accountType,
          user.corporateProfile?.companyName || (corp ? "Corporate" : "Individual"),
          details?.headcount || 1,
          details?.duration || "Update",
          details?.mealSchedule
            ?.map((m) => m.day + ": " + (m.description || "Catalog meal").slice(0, 50))
            .join(" | ") || message,
          [user.email, details?.deliveryAddress, details?.customerNotes]
            .filter(Boolean)
            .join(" · ") || "None",
          admin,
        ];
        jobs.push({ channel: "whatsapp", topic: kind, title, values: values.map(String), path: admin });
      }
    }
    if (jobs.length) tasks.push(Job.insertMany(jobs));
    await Promise.all(tasks);
  } catch (error) {
    console.error("Notification storage failed", error.name);
  }
}
