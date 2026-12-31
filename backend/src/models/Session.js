import mongoose from "mongoose";
const schema = new mongoose.Schema({
  _id: String,
  account: {type:mongoose.Schema.Types.ObjectId, required:true, index:true},
  version: {type:Number, required:true},
  role: {type:String, required:true},
  idleUntil: {type:Date, required:true, expires:0},
  expiresAt: {type:Date, required:true},
});
export default mongoose.model("Session", schema);
