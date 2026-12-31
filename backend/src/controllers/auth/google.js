import { access, enroll } from "../../verification/accounts.js";
import jwt from "jsonwebtoken";
import User from "../../models/User.js";

import { verifyGoogleCredential } from "../../services/googleAuthService.js";

export const googleLogin = async (req, res) => {
  try {
    let profile;
    try {
      profile = await verifyGoogleCredential(req.body.credential, req.body.accessToken);
    } catch {
      return res.status(401).json({
        success: false,
        message: "Google identity could not be verified. Please sign in again.",
      });
    }
    const user =
      (await User.findOne({ googleId: profile.googleId }).select("+password")) ||
      (await User.findOne({ email: profile.email }).select("+password"));

    if (user) {
      res.locals.auditAccount = user;
      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: "This account is disabled.",
        });
      }

      if (user.googleId && user.googleId !== profile.googleId) {
        return res.status(409).json({
          success: false,
          message: "This email is linked to another Google account.",
        });
      }

      if (!user.googleId) {
        const hasPassword = Boolean(user.password);
        const canLink = profile.authoritative && (!hasPassword || user.isEmailVerified === true);

        if (!canLink) {
          return res.status(409).json({
            success: false,
            message:
              "An account with this email already exists and has not been email-verified. Sign in with your password to use this account, or contact support before linking Google.",
          });
        }

        res.locals.linked = true;
        user.googleId = profile.googleId;
        user.isEmailVerified = true;
        await user.save();
      }

      return await access(res, user, "Google");
    }

    const profileToken = jwt.sign(
      {
        purpose: "google-profile",
        authoritative: profile.authoritative,
        googleId: profile.googleId,
        email: profile.email,
        name: profile.name,
      },
      process.env.JWT_SECRET,
      { expiresIn: "15m" },
    );

    return res.json({
      success: true,
      profileRequired: true,
      profileToken,
      googleProfile: {
        name: profile.name,
        email: profile.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Google sign-in failed. Please try again.",
    });
  }
};

export async function completeGoogleProfile(req, res) {
  const header = req.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : req.body.profileToken;
  let profile;
  try {
    profile = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Google session expired. Please sign in again." });
  }
  if (profile.purpose !== "google-profile")
    return res.status(401).json({ message: "Invalid registration session." });
  return enroll(req, res, profile);
}
