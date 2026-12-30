import assert from "node:assert/strict";
import nodemailer from "nodemailer";
import {randomBytes} from "node:crypto";
import {Alert,Job} from "../src/alerts/store.js";
import {processOne} from "../src/alerts/worker.js";
import {deliverEmail,formatMail} from "../src/alerts/mail.js";
import {encryptSecret} from "../src/utils/secretEncryption.js";
import User from "../src/models/User.js";
import EmailSetting from "../src/models/EmailSetting.js";

export async function activityChecks(api,token,customer,mealSchedule,password){
 const admin=await User.findOne({role:"admin"});
 const original=admin.email;
 const newPassword="Aa1!"+randomBytes(14).toString("hex");
 const updated=await api("/auth/change-password",customer,{currentPassword:password,newPassword},200,"PUT");
 await api("/auth/me",customer,null,401);
 customer=(await api("/auth/login",null,{email:"customer@example.invalid",password:newPassword})).token;
 await api("/auth/logout",updated.token,{});
 await api("/auth/me",updated.token,null,401);
 await api("/auth/me",customer);
 assert.ok(await Job.exists({email:"customer@example.invalid",title:"Password changed"}));
 assert.ok(await Job.exists({email:"customer@example.invalid",title:"Signed out"}));
 const target={adminId:admin._id};
 const count=()=>Job.countDocuments({...target,title:/^Menu /});
 const before=await count();
 await api("/menus",customer,{name:"Forbidden",mealSchedule},403);
 await api("/menus",token,{name:"Invalid",mealSchedule:[]},400);
 assert.equal(await count(),before);
 const menu=(await api("/menus",token,{name:"Audit menu",mealSchedule},201)).menu;
 await api("/menus/"+menu._id,token,{name:"Revised menu"},200,"PUT");
 await api("/menus/"+menu._id,token,null,200,"DELETE");
 assert.equal(await count(),before+3);
 for(const title of ["Menu created","Menu updated","Menu deleted"]){
 assert.ok(await Alert.exists({recipient:admin._id,title,message:{$regex:menu._id}}),title);
 assert.ok(await Job.exists({...target,title,message:{$regex:menu._id}}),title);
 }
 const user=await User.findOne({email:"customer@example.invalid"});
 for(const title of ["Password sign-in successful","Your Khao Piyo account is active","Password reset completed","Complaint submitted"]){
 assert.ok(await Alert.exists({recipient:user._id,title}),title);
 assert.ok(await Job.exists({email:user.email,title}),title);
 }
 assert.ok(await Job.exists({title:"Google sign-in successful",security:true}));
 assert.ok(await Job.exists({...target,title:"Website settings updated"}));
 const job=await Job.findOne({...target,title:"New Customization Request Received",message:/Lentils on Monday/});
 assert.ok(job?.message.includes("Test address")&&job.message.includes("Demo Office")&&job.message.includes("03012345002"));
 const formatted=formatMail(job);
 assert.match(formatted.html,/wa.me\/923012345002/);
 assert.match(formatted.html,/Review customization request/);
 assert.ok(!formatMail({title:"<script>",message:"<img onerror=1>",path:"/"}).html.includes("<script>"));
 const customerReceipt=await Job.findOne({email:{$exists:true},title:"Customization request submitted",message:/Lentils on Monday/});
 assert.ok(customerReceipt&&!customerReceipt.adminId&&!customerReceipt.chat);
 assert.ok(!await Job.exists({message:/app-session|\/reset-password\/|\/verify-email\//}));
 const prior=nodemailer.createTransport,env=process.env.EMAIL_ENCRYPTION_KEY;
 const sent=[];
 try{
 process.env.EMAIL_ENCRYPTION_KEY=randomBytes(32).toString("hex");
 nodemailer.createTransport=()=>({sendMail:async mail=>sent.push(mail),close(){}});
 await EmailSetting.findOneAndUpdate({key:"primary"},{enabled:true,host:"smtp.invalid",username:"test",encryptedPassword:encryptSecret("test"),senderEmail:"qa@example.invalid"},{upsert:true});
 await User.updateOne({_id:admin.id},{email:"updated@example.invalid"});
 await Job.updateOne({_id:job.id},{due:new Date(1)});
 await processOne();
 assert.equal(sent[0].to,"updated@example.invalid");
 assert.equal((await Job.findById(job.id)).state,"submitted");
 await deliverEmail(customerReceipt);
 assert.equal(sent[1].to,customerReceipt.email);
 await User.updateOne({_id:admin.id},{isActive:false});
 assert.equal(await deliverEmail(job),false);
 assert.equal(sent.length,2);
 }finally{
 await EmailSetting.deleteOne({key:"primary"});
 await User.updateOne({_id:admin.id},{isActive:true,email:original});
 nodemailer.createTransport=prior;
 if(env===undefined)delete process.env.EMAIL_ENCRYPTION_KEY;else process.env.EMAIL_ENCRYPTION_KEY=env;
 }
 console.log("Admin changes, security receipts, mock SMTP, recipient change and disabled admin passed");
 return customer;
}
