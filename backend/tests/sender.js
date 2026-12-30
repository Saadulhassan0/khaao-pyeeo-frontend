import assert from "node:assert/strict";
import {transport} from "../src/verification/transport.js";
import nodemailer from "nodemailer";
const fetcher=global.fetch,mailer=nodemailer.createTransport;
try{
 Object.assign(process.env,{TWILIO_ACCOUNT_SID:"fixture",TWILIO_AUTH_TOKEN:"fixture",TWILIO_FROM:"fixture",TWILIO_MESSAGING_SERVICE_SID:"",ADMIN_SMTP_USER:"qa@example.invalid",ADMIN_SMTP_PASSWORD:"fixture"});
 global.fetch=async(url,{body})=>{
 assert.equal(body.get("To"),"+923123456789");
 assert.equal(body.get("ValidityPeriod"),"60");
 assert.match(body.get("Body"),/123456/);
 assert.equal(body.get("From"),"fixture");
 return Response.json({sid:"fixture",status:"queued"});
 };
 process.env.SMS_VERIFICATION_ENABLED="false";
 assert.equal(await transport.send("sms","03123456789","123456","new"),false);
 process.env.SMS_VERIFICATION_ENABLED="true";
 assert.equal(await transport.send("sms","03123456789","123456","new"),true);
 global.fetch=async()=>Response.json({status:"failed"},{status:400});
 assert.equal(await transport.send("sms","03123456789","123456","new"),false);
 nodemailer.createTransport=()=>({sendMail:async message=>{
 assert.equal(message.to,"admin@example.invalid");
 assert.match(message.text,/123456/);
 },close(){}});
 assert.equal(await transport.send("email","admin@example.invalid","123456","admin"),true);
 console.log("SMS request, rejected send and administrator SMTP adapter passed offline.");
}finally{global.fetch=fetcher;nodemailer.createTransport=mailer}
