import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import AuditEvent from "../src/audit/store.js";
import {deviceInfo,networkInfo,sessionRef} from "../src/audit/context.js";

export async function auditChecks(api,admin,customer,corp,identity,order,proof) {
  assert.match(deviceInfo("Android 14 Mobile Chrome/135.0.1"),/Phone · Android 14 · Chrome\/? 135/);
  assert.match(networkInfo("8.8.8.8").network,/15169/);
  assert.equal(networkInfo("8.8.8.8").country,"United States");
  await api("/audit/me",null,null,401);
  for(const token of [customer,corp]) await api("/audit/all",token,null,403);
  const {items,current}=await api("/audit/me?group=complaints",customer);
  const complaint=items.find(row=>row.action.startsWith("Create complaint"));
  assert.ok(complaint?.record && !complaint.account && complaint.at);
  assert.equal(current,sessionRef(jwt.decode(customer).jti));
  assert.equal(complaint.session,current);
  assert.equal((await api("/audit/me?q="+complaint.record,corp)).items.length,0);
  const log=await api("/audit/all?q="+complaint.record,admin);
  assert.equal(log.items[0].account.email,identity.email);
  for(const id of [order._id,proof._id]){
    const records=(await api("/audit/me?q="+id,customer)).items;
    assert.ok(records.some(x=>x.session===current && x.result==="Success"));
  }
  const failures=await api("/audit/me?result=Failed&group=account",customer);
  assert.ok(failures.items.some(x=>x.action==="Password sign-in" && x.status===401));
  const byEmail=await api("/audit/all?q="+encodeURIComponent(identity.email),admin);
  assert.ok(byEmail.items.length && byEmail.items.every(x=>x.account.email===identity.email));
  const first=await api("/audit/all",admin);
  assert.ok(first.next);
  const second=await api("/audit/all?before="+first.next,admin);
  assert.ok(second.items.length && second.items.every(x=>x._id<first.next));
  await api("/audit/all?before=invalid",admin,null,400);
  assert.equal((await api("/audit/me?date=2000-01-01",customer)).items.length,0);
  const other=(await api("/auth/login",null,identity)).token;
  const secondDevice=await api("/audit/me",other);
  assert.notEqual(secondDevice.current,current);
  assert.ok(secondDevice.items.some(x=>x.session===secondDevice.current && x.action==="Password sign-in"));
  const related=(await api("/audit/me?q="+current,other)).items;
  assert.ok(related.length && related.every(x=>x.session===current));
  await api("/auth/logout",other,{});
  const before=await AuditEvent.countDocuments();
  await api("/auth/activity",customer,{});
  assert.equal(await AuditEvent.countDocuments(),before);
  const logs=JSON.stringify(await AuditEvent.find().lean());
  for(const secret of [identity.password,customer,jwt.decode(customer).jti,"Test complaint","paymentProof","Bearer "])
    assert.ok(!logs.includes(secret));
  console.log("Private audit history, order and complaint linkage, failed login, search and redaction passed");
}
