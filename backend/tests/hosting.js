import assert from "node:assert/strict";
import { once } from "node:events";
process.env.SERVE_FRONTEND = "true";
process.env.RENDER_EXTERNAL_URL = "https://kp.invalid";
delete process.env.FRONTEND_URL;
const { default: app } = await import("../src/app.js");
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
try {
  const base = "http://127.0.0.1:" + server.address().port;
  for (const path of ["/", "/login", "/admin/settings", "/register"]) {
    const result = await fetch(base + path);
    assert.equal(result.status, 200);
    assert.equal(result.headers.get("cross-origin-opener-policy"), "same-origin-allow-popups");
    const html = await result.text();
    assert.match(html, /id="root"/);
    const src = html.match(/src="(\/assets\/[^"]+.js)"/)[1];
    assert.equal((await fetch(base + src)).status, 200);
  }
  assert.equal(process.env.FRONTEND_URL, process.env.RENDER_EXTERNAL_URL);
  assert.equal((await fetch(base + "/.env")).status, 404);
  assert.equal((await fetch(base + "/api/health")).status, 200);
  assert.equal((await fetch(base + "/api/fake")).status, 404);
  assert.equal((await fetch(base + "/api/alerts/settings")).status, 401);
  console.log("Same-origin asset loading, deep links, API isolation and authentication passed");
} finally {
  server.close();
}
const { transport } = await import("../src/verification/transport.js");
process.env.BREVO_API_KEY = "fake";
process.env.BREVO_SENDER_EMAIL = "sender@example.invalid";
const original = globalThis.fetch;
const calls = [];
try {
  globalThis.fetch = async (url, opts) => {
    calls.push({ url, opts, payload: JSON.parse(opts.body) });
    return { ok: true };
  };
  for (const mode of ["admin", "new"]) {
    assert.ok(await transport.send("email", "user@example.invalid", "123456", mode));
  }
  assert.equal(calls.length, 2);
  for (const {url, opts, payload} of calls) {
    assert.equal(url, "https://api.brevo.com/v3/smtp/email");
    assert.equal(opts.headers["api-key"], "fake");
    assert.equal(payload.to[0].email, "user@example.invalid");
    assert.match(payload.textContent, /123456/);
  }
  console.log("Mock HTTPS email for admin and registration codes passed");
} finally {
  globalThis.fetch = original;
}
