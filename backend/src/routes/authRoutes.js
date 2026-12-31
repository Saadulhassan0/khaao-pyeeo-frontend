import verification from "../verification/routes.js";
import Session from "../models/Session.js";
import User from "../models/User.js";
import {limits,timing} from "../utils/generateToken.js";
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
  await Session.deleteOne({_id:req.loginSession._id});
  return res.json({ success:true });
});
router.post("/logout-all", protect, async (req,res)=>{
  const version = req.user.sessionVersion;
  await User.updateOne({_id:req.user._id},{$inc:{sessionVersion:1}});
  await Session.deleteMany({account:req.user._id,version:{$lte:version}});
  res.locals.securityTitle = "Signed out of all devices";
  return res.json({success:true});
});
router.get("/session", protect, (req,res)=>{
  res.json({session:timing(req.loginSession)});
});
// Background requests never renew a session. A delayed ping cannot revive an expired one.
router.post("/activity", protect, async (req,res)=>{
  const now = Date.now();
  const {idleMs} = limits(req.user.role);
  const row = await Session.findOneAndUpdate({
    _id:req.loginSession._id, idleUntil:{$gt:new Date(now)}, expiresAt:{$gt:new Date(now)},
  }, {$max:{idleUntil:new Date(Math.min(now+idleMs,+req.loginSession.expiresAt))}},
  {returnDocument:"after"});
  if(!row) return res.status(401).json({message:"Sign in again."});
  return res.json({session:timing(row)});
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
