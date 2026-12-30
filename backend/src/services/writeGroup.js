import mongoose from "mongoose";
mongoose.set("transactionAsyncLocalStorage", true);
let supportsTransactions;

// Standalone MongoDB uses the same retry-safe writes without a session.
export async function writeGroup(work) {
  if (supportsTransactions === undefined) {
    const hello = await mongoose.connection.db.command({ hello: 1 });
    supportsTransactions = Boolean(hello.setName || hello.msg === "isdbgrid");
  }
  return supportsTransactions ? mongoose.connection.transaction(work) : work();
}
