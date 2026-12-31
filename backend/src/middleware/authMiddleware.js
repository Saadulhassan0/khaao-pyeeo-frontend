import { smsEnabled } from "../verification/transport.js";
import Session from "../models/Session.js";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({expired:true,
        success: false,
        message: "Authentication required.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({expired:true,
        success: false,
        message: "Authentication token is missing.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.assured || decoded.purpose !== "app-session" || !decoded.id) {
      return res.status(401).json({expired:true,
        success: false,
        message: "Invalid application session token.",
      });
    }

    if (!decoded.jti) return res.status(401).json({expired:true,message:"Sign in again."});
    const [user, session] = await Promise.all([
      User.findById(decoded.id),
      Session.findOne({_id:decoded.jti, account:decoded.id, version:decoded.version}).lean(),
    ]);
    const now = Date.now();
    if (!session || !user?.isActive || session.role !== user.role ||
        decoded.version !== user.sessionVersion || session.idleUntil <= now || session.expiresAt <= now)
      return res.status(401).json({expired:true,message:"Session expired. Sign in again."});
    req.loginSession = session;
    res.set("Cache-Control","no-store");
    if (!user.isEmailVerified || (smsEnabled() && user.role !== "admin" && !user.isPhoneVerified))
      return res.status(401).json({expired:true, message: "Complete verification. Sign in again." });
    req.user = user;

    return next();
  } catch (error) {
    return res.status(401).json({expired:true,
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

export const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required.",
    });
  }

  return next();
};

export function customerOnly(req, res, next) {
  if (req.user?.role !== "customer" || !["individual", "corporate"].includes(req.user.accountType))
    return res
      .status(403)
      .json({ success: false, message: "Use a customer account for this action." });
  next();
}

export function corporateOnly(req, res, next) {
  if (req.user?.role !== "customer" || req.user?.accountType !== "corporate")
    return res.status(403).json({ message: "Corporate account required." });
  next();
}
