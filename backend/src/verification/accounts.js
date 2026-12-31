import bcrypt from "bcryptjs";
import { publish } from "../alerts/publish.js";
import User from "../models/User.js";
import {
  phoneNumber,
  localPhone,
  phoneLookup,
  validEmail,
  validPassword,
  passwordRule,
} from "../services/phone.js";
import generateToken from "../utils/generateToken.js";
import { publicUser } from "../controllers/auth/accountHelpers.js";
import { smsEnabled } from "./transport.js";
import { begin, fail } from "./codes.js";

const clean = (v) => (typeof v === "string" ? v.trim() : "");
export async function checkPhone(phone, except) {
  if (!phoneNumber(phone)) fail(400, "Enter an 11-digit Pakistani mobile number starting with 03.");
  if (await User.exists({ ...phoneLookup(phone), ...(except ? { _id: { $ne: except } } : {}) }))
    fail(409, "Mobile number already registered. Use a different number.");
}
export async function enroll(req, res, google) {
  const b = req.body;
  const email = clean(google?.email ?? b.email).toLowerCase(),
    phone = phoneNumber(b.phone),
    accountType = b.accountType || "individual";
  if (!validEmail(email) || !["individual", "corporate"].includes(accountType) || !phone)
    fail(400, "Check email, mobile number and account type.");
  const setPassword = !google || (b.password != null && b.password !== "");
  if (setPassword && !validPassword(b.password)) fail(400, passwordRule);
  const corp = accountType === "corporate";
  const name = clean(corp ? b.representativeName : (b.name ?? google?.name));
  if (!name) fail(400, "Enter your name.");
  const profile = { name, email, phone, accountType, googleId: google?.googleId };
  const keys = [{ email }, phoneLookup(phone)];
  if (google) keys.push({ googleId: google.googleId });
  if (corp) {
    const headcount = Number(b.headcount),
      companyName = clean(b.companyName),
      companyAddress = clean(b.companyAddress);
    if (!companyName || !companyAddress || !Number.isInteger(headcount) || headcount < 3)
      fail(400, "Enter company details and at least 3 people.");
    profile.corporateProfile = {
      companyName,
      companyAddress,
      representativeName: name,
      contactNumber: phone,
      headcount,
    };
    profile.companyNameKey = companyName.toLowerCase();
    keys.push({ companyNameKey: profile.companyNameKey });
  }
  if (await User.exists({ $or: keys }))
    fail(
      409,
      "An account already uses this email, phone or company. Sign in or correct your details.",
    );
  if (setPassword) profile.password = await bcrypt.hash(b.password, 12);
  if (google?.authoritative && !smsEnabled()) {
    res.status(201);
    return finish(res, { mode: "new", profile, step: "google" });
  }
  return begin(res, { mode: "new", profile, step: google?.authoritative ? "sms" : "email" }, 202);
}
export async function session(res, user, end) {
  return res.json({
    success: true,
    ...(await generateToken(user,end)),
    user: publicUser(user),
  });
}
export async function access(res, user, provider) {
  res.locals.auditAccount = user;
  const admin = user.role === "admin";
  if (!admin && user.isEmailVerified &&
      (!smsEnabled() || (user.isPhoneVerified && phoneNumber(user.phone))))
    return session(res, user);
  const profile = {
    email: user.email,
    phone: localPhone(user.phone),
    needsPassword: !admin && !user.password,
  };
  return begin(res, {
    account: user.id,
    version: user.sessionVersion,
    mode: admin ? "admin" : "existing",
    provider,
    profile,
    step: admin || !user.isEmailVerified ? "email" : "details",
  });
}

export async function finish(res, flow) {
  const p = flow.profile;
  if (flow.mode === "new") {
    await checkPhone(p.phone);
    const user = await User.create({ ...p, isEmailVerified: true, isPhoneVerified: flow.step === "sms" });
    await publish({
      customer: user,
      kind: "registration",
      security: true,
      staff: true,
      id: user.id,
      title: "Your Khao Piyo account is active",
      message:
        "Your " +
        user.accountType +
        " account was created with this email. Your email is verified. If this was not you, contact support immediately.",
    });
    return session(res, user);
  }
  const user = await User.findById(flow.account);
  if (
    !user?.isActive ||
    user.email !== p.email ||
    user.sessionVersion !== flow.version ||
    (user.role === "admin") !== (flow.mode === "admin")
  )
    fail(401, "Account changed. Please sign in again.");
  const updates = { isEmailVerified: true };
  // Confirming the inbox of a returning user must leave their phone record untouched.
  if (flow.mode === "change" || (flow.mode === "existing" && flow.step !== "email")) {
    await checkPhone(p.phone, flow.account);
    updates.phone = p.phone;
    updates.isPhoneVerified = flow.step === "sms" ||
      (user.isPhoneVerified === true && localPhone(user.phone) === p.phone);
    if (user.accountType === "corporate") updates["corporateProfile.contactNumber"] = p.phone;
    if (p.password) updates.password = p.password;
  }
  const condition = {
    _id: user.id,
    email: p.email,
    role: user.role,
    isActive: true,
    ...(flow.version
      ? { sessionVersion: flow.version }
      : { $or: [{ sessionVersion: 0 }, { sessionVersion: { $exists: false } }] }),
  };
  const updated = await User.findOneAndUpdate(
    condition,
    { $set: updates, ...(flow.mode === "admin" ? {} : { $inc: { sessionVersion: 1 } }) },
    { returnDocument: "after", runValidators: true },
  );
  if (!updated) fail(401, "Session changed. Sign in again.");
  res.locals.securityTitle =
    flow.mode === "change"
      ? "Contact number changed"
      : flow.mode === "existing"
        ? "Account verification completed"
        : flow.provider + " sign-in verified";
  return session(res, updated, flow.profile.originalEnd);
}
