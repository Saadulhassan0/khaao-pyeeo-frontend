import express from "express";
import {protect,adminOnly} from "../middleware/authMiddleware.js";
import User from "../models/User.js";
import AuditEvent,{days} from "./store.js";
import {sessionRef} from "./context.js";

const router=express.Router();
const validId=value=>typeof value==="string" && /^[\da-f]{24}$/i.test(value);
const pageSize=12;

function list(all) {
  return async (req,res)=>{
    const {q="",group,result,before,date}=req.query;
    const filter={purgeAt:{$gt:new Date()}};
    const invalid=()=>res.status(400).json({message:"Check your search and date."});
    if(typeof q!=="string" || q.length>254) return invalid();
    if(!all) filter.account=req.user._id;
    if(before) {
      if(!validId(before)) return invalid();
      filter._id={$lt:before};
    }
    if(group) {
      if(typeof group!=="string" || !/^[a-z-]{1,32}$/.test(group)) return invalid();
      filter.group=group;
    }
    if(result) {
      if(!["Success","Pending","Failed"].includes(result)) return invalid();
      filter.result=result;
    }
    if(date) {
      if(typeof date!=="string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return invalid();
      const start=Date.parse(date+"T00:00:00+05:00");
      if(!Number.isFinite(start)) return invalid();
      filter.at={$gte:new Date(start),$lt:new Date(start+86400000)};
    }
    const term=q.trim();
    if(term) {
      const escaped=term.replace(/[.*+?^{}$()|[\]\\]/g,"\\$&");
      filter.$or=[{session:term.toLowerCase()},{reference:term},{action:new RegExp(escaped,"i")}];
      if(validId(term)) {
        filter.$or.push({record:term.toLowerCase()});
        if(all) filter.$or.push({account:term});
      }
      if(all) {
        filter.$or.push({ip:term});
        if(term.includes("@")) {
          const user=await User.findOne({email:term.toLowerCase()},"_id").lean();
          if(user) filter.$or.push({account:user._id});
        }
      }
    }
    const query=AuditEvent.find(filter,"-purgeAt").sort({_id:-1}).limit(pageSize+1).lean();
    if(all) query.populate("account","name email");
    const items=await query;
    const more=items.length>pageSize;
    if(more) items.pop();
    if(!all) for(const item of items) delete item.account;
    res.json({items,days,current:sessionRef(req.loginSession._id),next:more?items.at(-1)._id:null});
  };
}
router.get("/me",protect,list(false));
router.get("/all",protect,adminOnly,list(true));
export default router;
