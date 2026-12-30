import verification from "../verification/routes.js";
import ClosedSession from "../models/ClosedSession.js";
import express from "express";
import {
  register,
  login,
  googleLogin,
  completeGoogleProfile,
  getMe,
  updateMe,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import {
  loginLimiter,
  registerLimiter,
  googleAuthLimiter,
  googleProfileCompleteLimiter,
  forgotPasswordLimiter,
  resetPasswordLimiter,
  verifyEmailLimiter,
  resendVerificationLimiter,
} from "../middleware/rateLimiters.js";

const router = express.Router();

router.use("/verification", verification);
router.post("/register", registerLimiter, register);
router.post("/logout", protect, async (req, res) => {
  await ClosedSession.updateOne(
    { _id: req.sessionKey },
    { $setOnInsert: { expiresAt: req.sessionExpiry } },
    { upsert: true },
  );
  return res.json({ success: true });
});
router.post("/login", loginLimiter, login);
router.post("/google", googleAuthLimiter, googleLogin);
router.post("/google/complete-profile", googleProfileCompleteLimiter, completeGoogleProfile);

router.post("/verify-email", verifyEmailLimiter, verifyEmail);

router.post("/resend-verification", resendVerificationLimiter, protect, resendVerification);

router.get("/me", protect, getMe);

router.put("/me", protect, updateMe);
router.put("/change-password", protect, changePassword);
router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);

router.post("/reset-password", resetPasswordLimiter, resetPassword);

export default router;
