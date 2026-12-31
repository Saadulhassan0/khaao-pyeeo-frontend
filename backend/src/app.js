import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import {audit} from "./audit/record.js";
import auditRoutes from "./audit/routes.js";
import { activity } from "./alerts/activity.js";
import alertRoutes from "./alerts/routes.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import foodRoutes from "./routes/foodRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import customizationRequestRoutes from "./routes/customizationRequestRoutes.js";
import subscriptionRequestRoutes from "./routes/subscriptionRequestRoutes.js";
import subscriptionRoutes from "./routes/subscriptionRoutes.js";
import deliveryRoutes from "./routes/deliveryRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import corporateRoutes from "./routes/corporateRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";
import websiteSettingRoutes from "./routes/websiteSettingRoutes.js";
import planRoutes from "./routes/planRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();
const bundled = process.env.SERVE_FRONTEND === "true";
if (process.env.RENDER_EXTERNAL_URL) {
  process.env.FRONTEND_URL ||= process.env.RENDER_EXTERNAL_URL;
  app.set("trust proxy", 1);
}
app.use(helmet(bundled ? {
  crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
  contentSecurityPolicy: { directives: {
    scriptSrc: ["'self'", "https://accounts.google.com"],
    frameSrc: ["'self'", "https://accounts.google.com"],
    connectSrc: ["'self'", "https://accounts.google.com", "https://oauth2.googleapis.com"],
    imgSrc: ["'self'", "data:", "blob:", "https://*.googleusercontent.com"],
  } },
} : {}));

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

const defaults = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: "draft-7",
  legacyHeaders: false,
};
// Browsing and notification refreshes must not consume the write allowance.
export const reads = rateLimit({ ...defaults, limit: 1000 });
export const writes = rateLimit({ ...defaults, limit: 200 });
// One activity ping per active tab every 15 seconds. Keep checkout and profile writes independent.
const pingLimiter = rateLimit({ ...defaults, limit: 1000 });
app.use("/api", (req, res, next) => {
  if (req.method === "POST" && req.path === "/auth/activity") return pingLimiter(req,res,next);
  const limiter = ["GET", "HEAD"].includes(req.method) ? reads : writes;
  limiter(req, res, next);
});

if (!bundled) app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "KHAAO PYEEO API is running",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Backend is healthy",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use("/api", activity);
app.use("/api", audit);
app.use("/api/audit",auditRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/food", foodRoutes);
app.use("/api/menus", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/customization-requests", customizationRequestRoutes);
app.use("/api/subscription-requests", subscriptionRequestRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/deliveries", deliveryRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/corporate", corporateRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/website-settings", websiteSettingRoutes);
app.use("/api/plans", planRoutes);

if (bundled) {
  const dist = fileURLToPath(new URL("../../frontend/dist/", import.meta.url));
  app.use("/api", notFound);
  app.use(express.static(dist, { dotfiles: "deny" }));
  app.get("/{*path}", (req, res, next) => {
    if (!req.accepts("html") || req.path.includes(".")) return next();
    res.sendFile("index.html", { root: dist });
  });
}
app.use(notFound);

app.use(errorHandler);

export default app;
