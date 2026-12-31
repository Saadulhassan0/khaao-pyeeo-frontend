import mongoose from "mongoose";

const configured = Number(process.env.AUDIT_RETENTION_DAYS);
export const days = Number.isInteger(configured) && configured>0 && configured<=3650 ? configured : 90;
const schema = new mongoose.Schema({
  at: {type:Date,default:Date.now},
  purgeAt: {type:Date,required:true,expires:0},
  account: {type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
  kind: String, action: String, group: String, result: String, status: Number,
  record: String, reference: String, session: String,
  device: String, ip: String, network: String, country: String,
},{versionKey:false});
schema.index({account:1,_id:-1});
schema.index({session:1,_id:-1});
schema.index({record:1,_id:-1});
schema.index({group:1,_id:-1});
export default mongoose.model("AuditEvent",schema);
