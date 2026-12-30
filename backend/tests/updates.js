import assert from "node:assert/strict";
import { Job } from "../src/alerts/store.js";
import { whatsapp } from "../src/alerts/worker.js";
export async function updates(api, admin, token, corp) {
  const root = "/customization-requests",
    cfg = "/alerts/settings",
    site = "/admin/website-settings";
  for (const path of [
    root,
    "/orders",
    "/payments",
    "/subscription-requests",
    "/complaints",
    "/corporate/calculate-price",
  ])
    await api(path, admin, {}, 403);
  await api(cfg, token, null, 403);
  await api(site, token, {}, 403, "PUT");
  await api(site, admin, { landing: { plan0link: "https://example.invalid" } }, 400, "PUT");
  const save = (whatsapp) =>
    api(
      site,
      admin,
      { phone: "03012345000", whatsapp, landing: { hero: "", credit: "Local test" } },
      200,
      "PUT",
    );
  await save("03000000001");
  assert.equal((await api("/website-settings")).settings.landing.credit, "Local test");
  assert.equal((await api(cfg,admin)).options.whatsapp,false);
  await api(cfg,token,{whatsapp:true},403,"PUT");
  await api("/alerts/test",admin,{},400);
  delete process.env.WA_ACCESS_TOKEN;
  await api(cfg,admin,{whatsapp:true},200,"PUT");
  const waiting = await api(cfg,admin);
  assert.equal(waiting.options.whatsapp,true);
  assert.equal(waiting.configured,false);
  await api("/alerts/test",admin,{},400);
  Object.assign(process.env, { WA_ACCESS_TOKEN:"fake", WA_PHONE_NUMBER_ID:"fake",
    WA_GRAPH_VERSION:"v0", WA_TEMPLATE_NAME:"test" });
  await api(cfg, admin, { whatsapp: true, email: true, topics: ["customization"] }, 200, "PUT");
  const body = {
    headcount: 4,
    deliveryAddress: "Test address",
    mealSchedule: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day) => ({
      day,
      description: "Lentils on " + day,
    })),
  };
  await api(root, corp, { ...body, mealSchedule: [] }, 400);
  const item = (await api(root, corp, body, 201)).data;
  const job = await Job.findOne({ channel: "whatsapp", "values.0": item.reference });
  assert.equal(job.values[2], "03012345002");
  assert.equal(job.values[4], "Demo Office");
  assert.ok(await Job.exists({ channel: "email", message: { $regex: item.reference } }));
  const original = globalThis.fetch;
  async function mock(number) {
    const env = process.env;
    try {
      process.env = {
        ...env,
        WA_ACCESS_TOKEN: "fake",
        WA_PHONE_NUMBER_ID: "fake",
        WA_GRAPH_VERSION: "v0",
        WA_TEMPLATE_NAME: "test",
      };
      globalThis.fetch = async (_, init) => {
        const b = JSON.parse(init.body);
        assert.equal(b.to, number);
        assert.equal(b.template.components[0].parameters.length, 10);
        return { ok: true };
      };
      await whatsapp(job);
    } finally {
      globalThis.fetch = original;
      process.env = env;
    }
  }
  await mock("923000000001");
  await save("03000000002");
  await mock("923000000002");

  await api(cfg,admin,{email:true},200,"PUT");
  assert.equal((await api(cfg,admin)).options.whatsapp,true);
  await api(cfg,admin,{whatsapp:false},200,"PUT");
  await api("/alerts/test",admin,{},400);
  const off = (await api(cfg,admin)).options;
  assert.equal(off.whatsapp,false);
  assert.deepEqual(off.topics,["customization"]);
  delete process.env.WA_ACCESS_TOKEN;
  console.log("Dashboard opt-in, missing provider, saved topics and disabled test sends passed");
  const inbox = (key) => api("/alerts", key);
  const alert = (await inbox(admin)).items.find((i) => i.message.includes(item.reference));
  assert.ok(alert);
  await api("/alerts/" + alert._id + "/read", token, {}, 200, "PATCH");
  assert.equal((await inbox(admin)).items.find((i) => i._id === alert._id).read, false);
  const path = root + "/" + item._id;
  await api(path, corp, { status: "accepted" }, 403, "PATCH");
  await api(path, admin, { status: "accepted" }, 400, "PATCH");
  await api(path, admin, { status: "accepted", quotedPrice: 4200, adminResponse: "Confirmed" }, 200, "PATCH");
  assert.ok((await inbox(corp)).items.some((i) => i.message.includes("Confirmed")));
  const sub = (await api("/subscriptions/my", corp)).data.find((s) => s.price === 4200);
  assert.equal(sub.mealSchedule[0].description, "Lentils on Monday");
  const complaint = (await api("/complaints/my", token)).data[0];
  const thread = "/complaints/" + complaint._id;
  await api(thread, admin, { adminResponse: "Looking into it" }, 200, "PATCH");
  await api(thread + "/reply", corp, { text: "Test" }, 404);
  await api(thread + "/reply", token, { text: "Thanks" });
  assert.equal((await api("/complaints/my", token)).data[0].replies.length, 2);
  await api("/alerts/all/read", token, {}, 200, "PATCH");
  assert.equal((await inbox(token)).unread, 0);
  await api(cfg, admin, { email: true, whatsapp: false, topics: ["customization"] }, 200, "PUT");
  console.log(
    "Role checks, settings, mock WhatsApp rerouting, inbox ownership, typed approval and replies passed",
  );
}
