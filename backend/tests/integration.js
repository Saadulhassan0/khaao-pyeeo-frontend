import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";
import {createRequire} from "node:module";
import mongoose from "mongoose";
import {OAuth2Client} from "google-auth-library";
import User from "../src/models/User.js";
import Plan from "../src/models/Plan.js";
import Menu from "../src/models/Menu.js";
import Food from "../src/models/FoodItem.js";
import Category from "../src/models/Category.js";
import Subscription from "../src/models/Subscription.js";
import generateToken from "../src/utils/generateToken.js";
import {businessDay} from "../src/services/businessDay.js";
import {once} from "node:events";

const requireTest=createRequire(new URL("../../qa/package.json",import.meta.url));
const {MongoMemoryServer,MongoMemoryReplSet}=requireTest("mongodb-memory-server-core");
const binary={version:"8.0.12"};
const args=["--wiredTigerEngineConfigString","log=(file_max=10MB,prealloc=false)"];
if(process.env.QA_SMALL_DISK==="1")args.push("--setParameter","indexBuildMinAvailableDiskSpaceMB=100");
const db=process.argv.includes("--replica")
 ?await MongoMemoryReplSet.create({binary,replSet:{count:1,storageEngine:"wiredTiger",args}})
 :await MongoMemoryServer.create({instance:{args},binary});
delete process.env.BREVO_API_KEY;
process.env.SMS_VERIFICATION_ENABLED="false";
process.env.JWT_SECRET=randomBytes(48).toString("hex");
process.env.GOOGLE_CLIENT_ID="test-only.invalid";
process.env.FRONTEND_URL="http://127.0.0.1:5167";
process.env.MONGODB_URI=db.getUri("isolated");
const {default:app}=await import("../src/app.js");
const {default:connect}=await import("../src/config/database.js");
let server,checks=0;
const {transport}=await import("../src/verification/transport.js");
 let latest;
 const sent=[];
 transport.send=async(channel,to,code,mode)=>{sent.push({channel,to,mode});latest=code;return true};
 const readCode=()=>latest;
 const verify=OAuth2Client.prototype.verifyIdToken;
const {getTokenInfo, request}=OAuth2Client.prototype;
OAuth2Client.prototype.getTokenInfo=async sub=>({
  sub, aud:sub==="wrong-app"?"other":process.env.GOOGLE_CLIENT_ID,
  expiry_date:Date.now()+(sub==="expired"?-60000:60000)
});
OAuth2Client.prototype.request=async ({headers})=>{
  const sub=headers.Authorization.slice(7);
  return {data:{sub:sub==="mismatch"?"different":sub,email:sub+"@example.invalid",
    hd:"example.invalid",name:"Test Member",email_verified:sub!=="unverified"}};
};
try{
  await connect();
  await Promise.all(Object.values(mongoose.models).map(m=>m.init()));
  server=app.listen(0,"127.0.0.1");await once(server,"listening");
  const url="http://127.0.0.1:"+server.address().port+"/api";
  OAuth2Client.prototype.verifyIdToken=async({idToken,audience})=>{
    assert.equal(audience,process.env.GOOGLE_CLIENT_ID);
    if(idToken==="invalid")throw new Error("Invalid test identity");
    return {getPayload:()=>({sub:idToken,email:idToken+"@example.invalid",hd:"example.invalid",email_verified:true,name:"Test Member"})};
  };
  async function api(path,token,body,expected=200,method=body?"POST":"GET"){
    const start=performance.now();const response=await fetch(url+path,{method,headers:{"Content-Type":"application/json",
      ...(token?{Authorization:"Bearer "+token}:{})},body:body?JSON.stringify(body):undefined});
    const result=await response.json();
    if(expected===201&&result.pending){
 assert.equal(response.status,202);
 let current=result;
 while(current.pending){
 assert.ok(current.sent,current.message);
 current=await api("/auth/verification/confirm",null,{ticket:current.ticket,code:readCode()});
 }
 return current;
 }
 assert.equal(response.status,expected,method+" "+path+" "+result.message);
    if(["/auth/login","/auth/register","/customization-requests"].includes(path)&&expected<300)console.log(path,Math.round(performance.now()-start),"ms");
    checks++;return result;
  }
  const {token:admin}=await generateToken(await User.create({role:"admin",isEmailVerified:true,name:"QA",email:"admin@example.invalid",phone:"03012345000"}));
  await api("/health");await api("/orders/my",null,null,401);
  const identity={name:"QA Customer",email:"customer@example.invalid",phone:"03012345001",password:"Aa1!"+randomBytes(12).toString("hex")};
  let {token}=await api("/auth/register",null,identity,201);
  await api("/auth/register",null,identity,409);
  await api("/auth/login",null,identity);
  await api("/auth/login",null,{...identity,password:"wrong"},401);
  await api("/admin/dashboard/stats",token,null,403);
  await api("/auth/google",null,{credential:"invalid"},401);
  for(const accessToken of ["wrong-app","expired","mismatch","unverified"])
    await api("/auth/google",null,{accessToken},401);
  const google=key=>api("/auth/google",null,{credential:key});
  const corporate={password:identity.password,accountType:"corporate",phone:"03012345002",companyName:"Demo Office",companyAddress:"Test street",representativeName:"QA",headcount:4};
  const finish="/auth/google/complete-profile";
  const {profileToken}=await google("office");
  const basicGoogle = await google("nopassword");
  const fresh = await api(finish,basicGoogle.profileToken,{email:"ignored@example.invalid",phone:"03219876452",name:"Google Only"},201);
  assert.equal(fresh.user.email,basicGoogle.googleProfile.email);
  assert.ok(!(await User.findById(fresh.user.id).select("+password")).password);
  assert.equal((await google("nopassword")).user.id,fresh.user.id);
  await api(finish,profileToken,{...corporate,headcount:2},400);
  await api(finish,profileToken,{...corporate,phone:"wrong"},400);
  await api(finish,profileToken,{...corporate,phone:identity.phone},409);
  const corp=await api(finish,profileToken,corporate,201);
  assert.equal((await google("office")).user.id,corp.user.id);
  assert.equal((await api("/auth/me",corp.token)).user.corporateProfile.headcount,4);
  await api(finish,profileToken,corporate,409);
  await api(finish,(await google("other")).profileToken,{...corporate,phone:"03012345222"},409);
  if(process.argv.some(a=>["--preview","--preview-check"].includes(a))) {
    const {demo}=await import("./preview.js");
    await demo({url,admin,token,corporate:corp.token});
  } else {
  const person=await api(finish,(await google("person")).profileToken,{password:identity.password,name:"A Customer",accountType:"individual",phone:"03012345003"},201);
  assert.equal((await google("person")).user.name,"A Customer");
  assert.equal(await User.countDocuments({googleId:"person"}),1);
  await api("/auth/me",profileToken,null,401);
  const category=await Category.create({name:"Lunch"});
  const food=await Food.create({category:category.id,name:"Rice",price:150});
  const mealSchedule=["Monday","Tuesday","Wednesday","Thursday","Friday"].map(day=>({day,meal:food.id}));
  const menu=await Menu.create({name:"Weekly",mealSchedule});
  const plan=await Plan.create({id:"basic",name:"Basic",weeklyPrice:900,monthlyPrice:3600,schedule:mealSchedule.map(m=>({...m,week:1}))});
  const orderData={items:[{itemType:"plan",planId:"basic",name:"Basic",duration:"monthly",unitPrice:1}],deliveryAddress:"Test street",contact:{name:"Guest",phone:"03012345011"}};
  const order=(await api("/orders",token,orderData,201)).data;
  assert.equal(order.totalAmount,3600);assert.equal(order.items[0].itemId,plan._id.toString());
  assert.equal(order.contact.name,"Guest");
  await Plan.updateOne({_id:plan._id},{active:false});
  await api("/orders",token,orderData,400);
  await Plan.updateOne({_id:plan._id},{active:true});
  const requests="/subscription-requests";
  const req=(await api(requests+"/my",token)).data[0];
  const accept=(id,menuId,status=200)=>api(requests+"/"+id,admin,{status:"accepted",menuId},status,"PATCH");
  await accept(req._id,undefined,409);
  await accept(req._id,menu.id,409);
  assert.equal(req.mealSchedule.length,20);
  assert.equal(await Subscription.countDocuments({order:order._id}),0);
  const payment={orderId:order._id,bookingReference:order.reference,amount:3600,transactionReference:"TEST",paymentProof:{name:"test.png",type:"image/png",dataUrl:"data:image/png;base64,"+Buffer.alloc(800000).toString("base64")}};
  await api("/payments",corp.token,payment,400);
  await api("/payments",token,{...payment,amount:12},400);
  await api("/payments",token,{...payment,paymentProof:null},400);
  const proof=(await api("/payments",token,payment,201)).payment;
  await api("/payments",token,payment,409);
  const day=businessDay();day.setUTCDate(day.getUTCDate()+(8-day.getUTCDay())%7);
  const generate=(offset,expected)=>api("/deliveries/generate",admin,{date:new Date(+day+offset*86400000).toISOString().slice(0,10)},expected);
  assert.equal((await generate(0)).data.created,0);
  const review=(p,status)=>api("/payments/"+p._id+"/status",admin,{status},200,"PATCH");
  await review(proof,"Rejected");
  await review((await api("/payments",token,payment,201)).payment,"Verified");
  assert.equal((await api("/orders/my",token)).data[0].paymentStatus,"paid");
  assert.equal(await Subscription.countDocuments({order:order._id}),1);
  const sub=(await api("/subscriptions/my",token)).data[0];
  assert.equal(new Date(sub.endDate)-new Date(sub.startDate),28*86400000);
  assert.equal(sub.mealSchedule[19].week,4);
  assert.equal(sub.paymentStatus,"Verified");
  assert.equal((await generate(-7)).data.created,0);
  assert.equal((await generate(28)).data.created,0);
  await generate(5,400);
  const pair=await Promise.all([generate(0),generate(0)]);
  assert.equal(pair.reduce((n,r)=>n+r.data.created,0),1);
  assert.equal((await generate(0)).data.duplicates,1);
  const proposal={customerType:"corporate",companyName:"Demo Office",duration:"weekly",planName:"Basic",headcount:4,subscriptionType:"predefined",deliveryAddress:"Test",estimatedPrice:0,menuId:menu.id};
  await api("/corporate/calculate-price",corp.token,proposal);
  const request=(await api(requests,corp.token,proposal,201)).data;
  await accept(request._id,menu.id);
  const company=(await api("/subscriptions/my",corp.token)).data[0];
  assert.equal(company.price,3600);
  const custom=(await api("/customization-requests",person.token,{deliveryAddress:"Test",mealSchedule},201)).data;
  await api("/customization-requests/"+custom._id,admin,{quotedPrice:1000,status:"accepted"},200,"PATCH");
  assert.equal((await api("/subscriptions/my",person.token)).data[0].price,1000);
  await api("/admin/dashboard/stats",admin);
  await api("/subscriptions/"+company._id,admin,{status:"expired"} ,200,"PATCH");
  const next=(await api(requests,corp.token,{...proposal,headcount:7,companyName:"New Office"},201)).data;
  await accept(next._id,menu.id);
  const renewed=(await api("/subscriptions/my",corp.token)).data.find(s=>s.status==="active");
  assert.equal(renewed.headcount,7);assert.equal(renewed.price,6300);
  assert.equal(renewed.companyName,"New Office");assert.ok(renewed.reactivatedAt);
  assert.notEqual(renewed._id,company._id);
  const invoice={...payment,orderId:undefined,subscriptionId:renewed._id,bookingReference:renewed.bookingReference,amount:6300};
  const newPayment=(await api("/payments",corp.token,invoice,201)).payment;
  await review(newPayment,"Verified");
  await api("/payments/"+newPayment._id+"/status",admin,{status:"Rejected"},409,"PATCH");
  await api("/payments",corp.token,invoice,400);
  const history=await api("/payments/my",corp.token);
  assert.equal(history.payments[0].verificationStatus,"Verified");
  await api("/subscriptions/"+renewed._id,admin,{status:"paused"},200,"PATCH");
  await api("/subscriptions/"+renewed._id,admin,{status:"active",startDate:"2020-01-01",endDate:"2020-01-08"},200,"PATCH");
  await api("/subscriptions/expire",admin,{});
  assert.equal((await Subscription.findById(renewed._id)).status,"expired");
  await api("/complaints",token,{category:"general",subject:"Feedback",description:"Test complaint"},201);
  await api("/complaints/my",token);
  await (await import("./audit.js")).auditChecks(api,admin,token,corp.token,identity,order,proof);
  await api("/auth/me",person.token,{phone:"invalid"},400,"PUT");
  await api("/auth/me",person.token,{name:"Updated profile",phone:"03012345003"},200,"PUT");
  assert.equal((await api("/auth/me",person.token)).user.name,"Updated profile");
  const {generateEmailVerificationToken,generateResetToken}=await import("../src/services/otpService.js");
  const stored=await User.findOne({email:identity.email});
  await api("/auth/verify-email",null,{token:generateEmailVerificationToken(stored._id)});
  const newPassword="Aa1!"+randomBytes(10).toString("hex");
  const reset=generateResetToken(stored._id);
  await api("/auth/reset-password",null,{token:reset,newPassword});
  await api("/auth/reset-password",null,{token:reset,newPassword},400);
  await api("/auth/me",token,null,401);
  token=(await api("/auth/login",null,{email:stored.email,password:newPassword})).token;
  await User.updateOne({_id:person.user.id},{isActive:false});
  await api("/auth/google",null,{credential:"person"},403);
  await api("/auth/me",person.token,null,401);
  await (await import("./plans.js")).plans({api,admin,token,corporate:corp.token,food,mealSchedule,payment,orderData,day});
  await (await import("./updates.js")).updates(api,admin,token,corp.token);
  token=await (await import("./activity.js")).activityChecks(api,admin,token,mealSchedule,newPassword);
  await (await import("./otp.js")).otp(api,readCode,identity,sent);
  await (await import("./sessions.js")).sessions(api);
  console.log("Passed HTTP checks:",checks);
  if(process.argv.includes("--powershell")){
    const {runScripts}=await import("./scripts.js");
    await runScripts(url,admin,api,identity);
  }
  if(process.argv.includes("--browser")){
    // The API and browser suites share one loopback address, but simulate separate clients.
    const {googleAuthLimiter}=await import("../src/middleware/rateLimiters.js");
    const {reads,writes}=await import("../src/app.js");
    for(const limiter of [reads,writes,googleAuthLimiter]) await limiter.resetKey("127.0.0.1");
    const {browse}=await import("../../qa/browser.mjs");
    await browse({readCode,url,admin,token,corporate:corp.token});
  }
  assert.ok(sent.length && sent.every(s=>s.channel==="email"),"Unexpected SMS delivery");
  console.log("Email-only verification passed. Zero SMS attempts.");
  }
}finally{
  OAuth2Client.prototype.verifyIdToken=verify;
  Object.assign(OAuth2Client.prototype,{getTokenInfo,request});
  server?.close();await mongoose.disconnect();await db.stop();
}
