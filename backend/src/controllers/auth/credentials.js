import bcrypt from "bcryptjs";
import User from "../../models/User.js";
import { phoneNumber, validEmail } from "../../services/phone.js";
import { access, enroll } from "../../verification/accounts.js";
export const register = (req, res) => enroll(req, res);
export async function login(req, res) {
  const identifier = String(req.body.identifier ?? req.body.email ?? req.body.phone ?? "")
    .trim()
    .toLowerCase();
  const password = req.body.password;
  if (
    (!validEmail(identifier) && !phoneNumber(identifier)) ||
    typeof password !== "string" ||
    !password
  )
    return res
      .status(400)
      .json({ message: "Enter an email or registered mobile number and password." });
  const query = phoneNumber(identifier)
    ? { phone: identifier, isPhoneVerified: true }
    : { email: identifier };
  const user = await User.findOne(query).select("+password");
  res.locals.auditAccount = user;
  if (!user?.isActive || !user.password || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ message: "Invalid email, mobile number or password." });
  return access(res, user, "Password");
}
