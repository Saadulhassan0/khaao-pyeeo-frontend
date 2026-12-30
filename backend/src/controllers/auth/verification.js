import User from "../../models/User.js";
import { notifyCustomer } from "../../services/notificationService.js";
import { verifyEmailVerificationToken } from "../../services/otpService.js";
import { publicUser, buildVerificationLink } from "../auth/accountHelpers.js";

export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token || typeof token !== "string") {
      return res.status(400).json({
        success: false,
        message: "A verification token is required.",
      });
    }

    let decoded;
    try {
      decoded = verifyEmailVerificationToken(token);
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification link.",
      });
    }

    const user = await User.findById(decoded.id);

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

    if (user.isEmailVerified) {
      return res.json({
        success: true,
        message: "Email already verified.",
        user: publicUser(user),
      });
    }

    res.locals.verified = true;
    user.isEmailVerified = true;
    await user.save();

    return res.json({
      success: true,
      message: "Email verified successfully.",
      user: publicUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to verify email.",
    });
  }
};

export const resendVerification = async (req, res) => {
  try {
    if (req.user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: "This email is already verified.",
      });
    }

    const link = buildVerificationLink(req.user._id);

    if (!link) {
      return res.status(500).json({
        success: false,
        message: "Email verification is not configured.",
      });
    }

    void notifyCustomer(
      req.user,
      "Verify your email - KHAAO PYEEO",
      `Please verify your email address to activate all features:\n\n${link}\n\nThis link is valid for 24 hours. If you did not create this account, you can ignore this email.`,
    );

    return res.json({
      success: true,
      message: "Verification email sent.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to send verification email.",
    });
  }
};
