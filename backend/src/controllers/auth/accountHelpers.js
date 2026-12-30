import { generateEmailVerificationToken } from "../../services/otpService.js";

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    accountType: user.accountType,
    corporateProfile: user.corporateProfile,
    profileImage: user.profileImage || "",
    isEmailVerified: user.isEmailVerified,
    isPhoneVerified: user.isPhoneVerified,
  };
}

export function buildVerificationLink(userId) {
  const base = process.env.FRONTEND_URL;

  if (!base) {
    console.warn("[auth] FRONTEND_URL is not set; email verification link not generated.");
    return "";
  }

  const token = generateEmailVerificationToken(userId);
  return `${base}/verify-email/${token}`;
}

export { publicUser };
