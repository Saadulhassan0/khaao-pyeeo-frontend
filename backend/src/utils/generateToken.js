import {randomUUID} from "node:crypto";
import jwt from "jsonwebtoken";
import Session from "../models/Session.js";

export function limits(role) {
  const admin = role === "admin";
  return {idleMs:(admin ? 15 : 30)*60000, maxMs:(admin ? 3 : 8)*3600000};
}

export function timing(row) {
  return {
    serverTime: Date.now(),
    idleUntil: +row.idleUntil,
    expiresAt: +row.expiresAt,
  };
}

// Credential changes rotate the token without extending the original sign-in.
export default async function generateToken(user, originalEnd = Infinity) {
  const {role, sessionVersion:version = 0} = user;
  const {idleMs,maxMs} = limits(role);
  const now = Date.now();
  const end = Math.floor(Math.min(now + maxMs, +originalEnd)/1000);
  if (end*1000 <= now) throw Object.assign(new Error("Sign in again."),{status:401});
  const jti = randomUUID();
  const token = jwt.sign({
    id:user.id, jti, version, purpose:"app-session", assured:true, exp:end,
  }, process.env.JWT_SECRET);
  const row = await Session.create({
    _id:jti, account:user.id, role, version,
    idleUntil:Math.min(now+idleMs,end*1000), expiresAt:end*1000,
  });
  return {token, session:timing(row)};
}
