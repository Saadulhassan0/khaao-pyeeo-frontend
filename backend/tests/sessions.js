import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import Session from "../src/models/Session.js";
import User from "../src/models/User.js";
import generateToken from "../src/utils/generateToken.js";

export async function sessions(api) {
  for (const [index,kind] of ["admin","individual","corporate"].entries()) {
    const admin=kind==="admin";
    const user=await User.create({
      name:"Session QA", email:"session-"+kind+"@example.invalid", phone:"0301234590"+index,
      role:admin?"admin":"customer",accountType:admin?"individual":kind,isEmailVerified:true,
    });
    const {token,session}=await generateToken(user);
    const {iat,exp,jti}=jwt.decode(token);
    const idle=(admin?15:30)*60000;
    assert.ok(Math.abs(exp-iat-(admin?3:8)*3600)<=1);
    assert.ok(Math.abs(session.idleUntil-session.serverTime-idle)<5000);
    const short=Date.now()+60000;
    await Session.updateOne({_id:jti},{idleUntil:short});
    assert.equal((await api("/auth/session",token)).session.idleUntil,short);
    const ping=await api("/auth/activity",token,{});
    assert.ok(ping.session.idleUntil>Date.now()+idle-5000);
    await Session.updateOne({_id:jti},{idleUntil:short-10000,expiresAt:short});
    assert.equal((await api("/auth/activity",token,{})).session.idleUntil,short);
    await Session.updateOne({_id:jti},{idleUntil:Date.now()-1});
    await api("/auth/activity",token,{},401);
    await api("/auth/me",token,null,401);
    const second=await generateToken(user);
    await Session.updateOne({_id:jwt.decode(second.token).jti},{expiresAt:Date.now()-1});
    await api("/auth/me",second.token,null,401);
    const a=await generateToken(user), b=await generateToken(user), c=await generateToken(user);
    await api("/auth/logout",a.token,{});
    await api("/auth/me",a.token,null,401);
    await api("/auth/me",b.token);
    await api("/auth/logout-all",b.token,{});
    for(const t of [b,c]) await api("/auth/me",t.token,null,401);
    await User.deleteOne({_id:user.id});
  }
  console.log("Session limits, non-renewing reads, expiry and both logout modes passed for all roles");
}
