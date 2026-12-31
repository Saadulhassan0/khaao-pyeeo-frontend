import { staffAlert, saveAlerts } from "../../alerts/publish.js";
import { validEmail, validPassword, passwordRule } from "../../services/phone.js";
import generateToken from "../../utils/generateToken.js";
import bcrypt from "bcryptjs";
import User from "../../models/User.js";
import { notifyCustomer } from "../../services/notificationService.js";
import { generateResetToken, verifyResetToken } from "../../services/otpService.js";

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current and new password are required.",
      });
    }

    if (!validPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: passwordRule,
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from the current password.",
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user || !user.password) {
      return res.status(400).json({
        success: false,
        message:
          "This account does not have a password set. Use Google sign-in or contact support.",
      });
    }

    const matches = await bcrypt.compare(currentPassword, user.password);

    if (!matches) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    const version = await replacePassword(user, newPassword);
    if (version === null)
      return res
        .status(400)
        .json({ message: "Please sign in again or request a fresh reset link." });

    return res.json({
      success: true,
      ...(await generateToken({id:user.id,role:user.role,sessionVersion:version+1},req.loginSession.expiresAt)),
      message: "Password updated successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to change password.",
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!validEmail(typeof email === "string" ? email.trim() : "")) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    res.locals.auditAccount = user;
    if (user) {
      try {
        const title = "Password reset requested";
        const message =
          "If you did not request a password reset, ignore the recovery email and review account access.";
        void Promise.all([
          staffAlert(
            title,
            user.name + " · " + user.email + "\n" + message,
            user.role === "admin"
              ? "/admin"
              : user.accountType === "corporate"
                ? "/admin/corporates"
                : "/admin/customers",
            "security",
            { mail: user.role !== "admin" },
          ),
          user.role !== "admin" &&
            saveAlerts([
              {
                title,
                message,
                recipient: user._id,
                path: user.accountType === "corporate" ? "/corporate" : "/customer",
                kind: "security",
              },
            ]),
        ]).catch((e) => console.error("Recovery alert unavailable", e.name));
        const token = generateResetToken(user._id, user.sessionVersion);
        const resetLink = `${process.env.FRONTEND_URL}/reset-password/${token}`;

        void notifyCustomer(
          user,
          "Password reset - KHAAO PYEEO",
          `Use this link to reset your password (valid for 15 minutes):\n\n${resetLink}\n\nIf you did not request this, you can ignore this email.`,
        );
      } catch (emailError) {
        console.error("Password reset email error:", emailError.message);
      }
    }

    return res.json({
      success: true,
      message: "If that email is registered, a password reset link has been sent.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request.",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Token and new password are required.",
      });
    }

    if (!validPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: passwordRule,
      });
    }

    const decoded = verifyResetToken(token);

    const user = await User.findById(decoded.id);
    if (user && (decoded.version ?? 0) !== user.sessionVersion)
      return res.status(400).json({ message: "This reset link has already been used." });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "This account is disabled.",
      });
    }

    const version = await replacePassword(user, newPassword);
    if (version === null)
      return res
        .status(400)
        .json({ message: "Please sign in again or request a fresh reset link." });

    res.locals.account = user;
    return res.json({
      success: true,
      message: "Password reset successfully. You can now log in with your new password.",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Invalid or expired reset token.",
    });
  }
};

async function replacePassword(user, newPassword) {
  const password = await bcrypt.hash(newPassword, 12);
  const version = user.sessionVersion;
  const saved = await User.updateOne(
    {
      _id: user._id,
      isActive: true,
      ...(version
        ? { sessionVersion: version }
        : { $or: [{ sessionVersion: 0 }, { sessionVersion: { $exists: false } }] }),
    },
    { $set: { password }, $inc: { sessionVersion: 1 } },
  );
  return saved.modifiedCount ? version : null;
}
