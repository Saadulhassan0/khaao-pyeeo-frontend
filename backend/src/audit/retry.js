import mongoose from "mongoose";
import AuditEvent from "./store.js";

// Preserve the original time, expiry and ID, even after an ambiguous write result.
const pendingSchema = new mongoose.Schema({
  event: {type:mongoose.Schema.Types.Mixed, required:true},
  due: {type:Date,index:true},
  attempts: {type:Number,default:0},
  purgeAt: {type:Date,expires:0},
});
const Pending = mongoose.model("PendingAudit", pendingSchema);
const memory = new Map();
async function persist(event) {
  await AuditEvent.updateOne({_id:event._id},{$setOnInsert:event},{upsert:true,runValidators:true});
}
async function enqueue(event) {
  await Pending.updateOne({_id:event._id},{$setOnInsert:{
    event, due:new Date(Date.now()+3000), purgeAt:event.purgeAt,
  }},{upsert:true});
}
export async function recordEvent(fields) {
  const document = new AuditEvent(fields);
  await document.validate();
  const event = document.toObject();
  try {
    await persist(event);
  } catch (err) {
    console.warn("Audit storage retry scheduled",err.name);
    try {
      await enqueue(event);
    } catch {
      // No disk writes to the web service filesystem. This last resort is process-local.
      if (memory.size >= 500) {
        console.error("Audit retry buffer full. Event could not be retained.");
        return;
      }
      memory.set(String(event._id),event);
      console.error("Audit database unavailable. Buffered in memory.");
    }
  }
}

export async function retryAudit() {
  for (const [id,event] of [...memory].slice(0,20)) {
    if (event.purgeAt > new Date()) await enqueue(event);
    memory.delete(id);
  }
  for (let count=0; count<20; count++) {
    const job = await Pending.findOneAndUpdate(
      {due:{$lte:new Date()},purgeAt:{$gt:new Date()}},
      {$set:{due:new Date(Date.now()+60000)},$inc:{attempts:1}},
      {returnDocument:"after",sort:{due:1}},
    );
    if (!job) break;
    try {
      await persist(job.event);
      await Pending.deleteOne({_id:job._id});
    } catch (err) {
      const wait = Math.min(300000,3000*2**Math.min(job.attempts,7));
      await Pending.updateOne({_id:job._id},{$set:{due:new Date(Date.now()+wait)}});
      console.error("Audit retry failed",err.name);
    }
  }
}

export function startAuditRetries() {
  let running=false;
  async function drain() {
    if (running) return;
    running=true;
    try { await retryAudit(); }
    catch (err) { console.error("Audit queue unavailable",err.name); }
    finally { running=false; }
  }
  void drain();
  setInterval(drain,15000).unref();
}
