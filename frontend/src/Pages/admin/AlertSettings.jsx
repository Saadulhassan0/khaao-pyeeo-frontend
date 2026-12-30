import { useInitialLoad } from "../../hooks/useInitialLoad";
import { useState } from "react";
import { apiRequest } from "../../services/apiClient";
export default function AlertSettings() {
  const [data, set] = useState(null),
    [busy, setBusy] = useState(false),
    [dirty, setDirty] = useState(false),
    [msg, say] = useState("");
  async function load() {
    try {
      set(await apiRequest("/alerts/settings"));
    } catch (e) {
      say(e.message);
    }
  }
  useInitialLoad(load);
  if (!data) return <p>{msg}</p>;
  const { options: o, configured, numberReady, topics, jobs } = data;
  function patch(changes) {
    setDirty(true);
    say("");
    set({ ...data, options: { ...o, ...changes } });
  }
  async function send(test) {
    setBusy(true);
    try {
      await apiRequest(test ? "/alerts/test" : "/alerts/settings", {
        method: test ? "POST" : "PUT",
        body: JSON.stringify(test ? {} : o),
      });
      say(test ? "Test queued. Refresh to check its status." : "Notification settings saved.");
      setDirty(false);
      await load();
    } catch (e) {
      say(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="kp-card">
      <h2>Notifications &amp; WhatsApp</h2>
      <p>
        Activity and request alerts go to each active administrator’s sign-in email. Changes are
        recorded under the signed-in account. Use a separate account for each administrator.
      </p>
      <p>
        Check email delivery below. The customer email switch applies to business
        updates. Sign-in and account security alerts stay enabled.
      </p>
      <p>
        Alerts use the saved WhatsApp number in Business Contact Details. Save number changes above
        before testing.
      </p>
      <p>
        {dirty ? "Unsaved changes. Select Save notifications." :
          !o.whatsapp ? "Automatic alerts are off. Visitors can still open WhatsApp from Contact Us." :
          !configured ? "Switch on. Delivery is waiting for Meta credentials and a template on the server." :
          !numberReady ? "Switch on. Save a valid WhatsApp number above, then refresh." :
          !o.topics.length ? "Switch on. Select at least one topic to receive alerts." :
          "Automatic alerts are on. Send a test to check delivery."}
      </p>
      <label>
        <input
          type="checkbox"
          disabled={busy}
          checked={o.email}
          onChange={(e) => patch({ email: e.target.checked })}
        />{" "}
        Customer email updates
      </label>
      <label>
        <input
          type="checkbox"
          disabled={busy}
          checked={o.whatsapp}
          onChange={(e) => patch({ whatsapp: e.target.checked })}
        />{" "}
        Automatic admin WhatsApp alerts
      </label>
      <div className="kp-grid">
        {topics.map((t) => (
          <label key={t}>
            <input
              type="checkbox"
              disabled={busy}
              checked={o.topics.includes(t)}
              onChange={(e) =>
                patch({
                  topics: e.target.checked ? [...o.topics, t] : o.topics.filter((x) => x !== t),
                })
              }
            />{" "}
            {t}
          </label>
        ))}
      </div>
      <button disabled={busy} onClick={() => send(false)}>Save notifications</button>
      <button disabled={busy || dirty || !configured || !numberReady || !o.whatsapp} onClick={() => send(true)}>
        Send WhatsApp test
      </button>
      <p role="status">{msg}</p>
      <details>
        <summary>Recent messages</summary>
        <button disabled={busy || dirty} onClick={load}>Refresh</button>
        {jobs.map((j) => (
          <p key={j._id}>
            {new Date(j.createdAt).toLocaleString()} · {j.title} · {j.channel} · {j.state}{" "}
            {j.lastError}
          </p>
        ))}
      </details>
    </section>
  );
}
