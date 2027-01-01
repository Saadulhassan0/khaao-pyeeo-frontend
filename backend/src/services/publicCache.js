// Only four public variants are cached. No personalized or authenticated data belongs here.
const entries = new Map();
const lifetime = 30000;

export function invalidateOnWrite(schema, group) {
  const clear = () => {
    for (const key of entries.keys()) if (key.startsWith(group + ":")) entries.delete(key);
  };
  for (const op of ["save","insertMany","updateOne","updateMany","findOneAndUpdate",
    "findOneAndReplace","findOneAndDelete","deleteOne","deleteMany","replaceOne","bulkWrite"]) {
    schema.post(op, clear);
  }
  schema.post("deleteOne", {document:true, query:false}, clear);
}

export async function publicRead(key, query) {
  let entry = entries.get(key);
  if (entry && entry.until > Date.now()) return entry.value;
  entry = { until: Date.now()+lifetime, value: Promise.resolve().then(query) };
  entries.set(key, entry);
  try {
    const data = await entry.value;
    // Avoid retaining very large base64 photo catalogues on small instances.
    if (entries.get(key) === entry && JSON.stringify(data).length > 4000000) entries.delete(key);
    return data;
  } catch (err) {
    if (entries.get(key) === entry) entries.delete(key);
    throw err;
  }
}
