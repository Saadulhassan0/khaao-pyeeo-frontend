import jwt from "jsonwebtoken";
import {recordEvent} from "./retry.js";
import {days} from "./store.js";
import {deviceInfo, networkInfo, sessionRef} from "./context.js";

const actions = {
  "auth/login":"Password sign-in", "auth/google":"Google sign-in", "auth/logout":"Sign out",
  "auth/logout-all":"Sign out of all devices", "auth/forgot-password":"Password reset request",
  "auth/reset-password":"Reset password", "auth/change-password":"Change password",
  "auth/me":"Edit profile", "auth/verify-email":"Verify email", "auth/resend-verification":"Request verification",
  "auth/verification/change":"Request mobile number change", "auth/verification/resend":"Resend code",
  "auth/verification/confirm":"Confirm verification code", "auth/verification/details":"Confirm profile",
  "corporate/profile":"Edit corporate profile", "corporate/calculate-price":"Calculate corporate price",
  "admin/website-settings":"Edit website settings", "admin/email-settings":"Edit email settings",
  "admin/email-settings/test":"Test outgoing email", "alerts/settings":"Edit notification settings",
  "alerts/test":"Test WhatsApp", "deliveries/generate":"Generate deliveries", "subscriptions/expire":"Check expiry",
};
const objects = {
  categories:"category", food:"food item", plans:"plan", menus:"menu", orders:"order",
  payments:"payment", deliveries:"delivery", subscriptions:"subscription", complaints:"complaint",
  "customization-requests":"customization request","subscription-requests":"subscription request",
  admin:"discount tier", alerts:"notification",
};
function describe(req,res,body,path,key,ok) {
  if (ok && body.token && res.statusCode===201) return "Register account";
  if (ok && res.locals.securityTitle) return res.locals.securityTitle;
  if (ok && res.locals.linked) return "Link Google account and sign in";
  if (actions[path]) return actions[path];
  if (key==="alerts") return "Mark notifications as read";
  if (path.endsWith("/reply")) return "Reply to complaint";
  if (key==="complaints" && req.body?.adminResponse) return "Respond to complaint";
  const verb={POST:"Create",PATCH:"Update",PUT:"Update",DELETE:"Delete"}[req.method];
  const row=body.payment || body.data || body.order || body.subscription;
  const status=row?.verificationStatus || row?.status;
  const suffix=ok && typeof status==="string" && /^[a-z _-]{1,35}$/i.test(status) ? " · "+status : "";
  return verb+" "+(objects[key] || "record")+suffix;
}
async function write(req,res,body,path) {
  const ok=res.statusCode<300 && body.success!==false;
  const actor=req.user || res.locals.account || res.locals.auditAccount || (ok && body.user);
  const account=actor?._id || actor?.id || req.auditAccountId;
  if (!account || res.locals.unchanged || !req.route) return;
  const key=path.split("/")[0];
  const group=["auth","corporate"].includes(key) ? "account"
    : ["admin","categories","food","menus","plans","alerts"].includes(key) ? "management" : key;
  const row=body.payment || body.data || body.order || body.subscription || body.menu ||
    body.plan || body.item || body.category;
  const id=req.params?.id || row?._id;
  const reference=row?.bookingReference || row?.reference;
  const issued=ok && typeof body.token==="string" && key==="auth" ? jwt.decode(body.token)?.jti : null;
  const result=!ok ? "Failed" : body.pending ? "Pending" : "Success";
  const at=new Date();
  await recordEvent({
    account, kind:actor?.role==="admin"?"admin":actor?.accountType,
    at,purgeAt:new Date(+at+days*86400000), result,status:res.statusCode,group,
    action:describe(req,res,body,path,key,ok),
    record:/^[a-f\d]{24}$/i.test(String(id)) ? String(id) : undefined,
    reference:typeof reference==="string" && /^[\w-]{1,80}$/.test(reference) ? reference : undefined,
    session:sessionRef(req.loginSession?._id || issued), device:deviceInfo(req.get("user-agent")),
    ...networkInfo(req.ip),
  });
}

// Only record server-identified accounts. Never serialize bodies, credentials or uploaded files.
export function audit(req,res,next) {
  const path=req.path.replace(/^\/|\/$/g,"").toLowerCase();
  if (!["POST","PUT","PATCH","DELETE"].includes(req.method) || path==="auth/activity") return next();
  const send=res.json.bind(res);
  res.json=body=>{
    res.json=send;
    return write(req,res,body || {},path)
      .catch(error=>console.error("Audit write failed",error.name))
      .then(()=>send(body));
  };
  next();
}
