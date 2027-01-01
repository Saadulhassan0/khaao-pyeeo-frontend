import { useInitialLoad } from "../../hooks/useInitialLoad";
import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/apiClient";
import Customer from "../customer/CustomerSidebar";
import Corporate from "../corporate/CorporateSidebar";
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import Review from "./RequestReview";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const endpoint = "/customization-requests";
export default function CustomizePlanPage() {
  const { user } = useAuth();
  const admin = user.role === "admin",
    corp = user.accountType === "corporate";
  const [list, setList] = useState([]),
    [notice, say] = useState(""),
    [busy, lock] = useState(false);
  const [seed, edit] = useState({});
  const attempt = useRef({});
  const [loadError, setLoadError] = useState("");
  const sequence = useRef(0);
  async function load() {
    const id = ++sequence.current;
    try {
      const result = await apiRequest(endpoint + (admin ? "" : "/my"));
      if (id === sequence.current) {
        setList(result.data);
        setLoadError("");
      }
    } catch (e) {
      if (id === sequence.current) setLoadError(e.message);
    }
  }
  useInitialLoad(load,true);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const fields = new FormData(form);
    const body = JSON.stringify({
      duration: fields.get("duration"),
      headcount: Number(fields.get("count")),
      deliveryAddress: fields.get("address"),
      customerNotes: fields.get("notes"),
      mealSchedule: days.map((day) => ({ day, description: fields.get(day) })),
    });
    if (attempt.current.body !== body)
      attempt.current = { body, key: crypto.randomUUID?.() || Date.now() + "-" + Math.random() };
    lock(true);
    say("");
    try {
      const { data } = await apiRequest(endpoint, {
        method: "POST",
        body,
        headers: { "Idempotency-Key": attempt.current.key },
      });
      attempt.current = {};
      edit({});
      form.reset();
      load();
      say("Request " + data.reference + " saved. We’ll notify you when it’s reviewed.");
    } catch (err) {
      say(err.message);
    } finally {
      lock(false);
    }
  }
  const content = (
    <div className="kp-wrap">
      {!admin && (
        <>
          <Link to="/plans">← Browse plans</Link>
          <form key={seed._id || "new"} onSubmit={submit} className="kp-card">
            <small>{corp ? "CORPORATE" : "INDIVIDUAL"} / CUSTOM PLAN</small>
            <h1>Plan your weekday meals</h1>
            <p>
              Write what you’d like each day. Our team will review your menu and confirm the price
              before payment.
            </p>
            <div className="kp-grid">
              <label>
                Duration
                <select name="duration" defaultValue={seed.duration}>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </label>
              <label>
                People
                <input
                  type="number"
                  name="count"
                  required
                  min={corp ? 3 : 1}
                  defaultValue={
                    seed.headcount ||
                    (corp ? Math.max(3, user.corporateProfile?.headcount || 3) : 1)
                  }
                />
              </label>
            </div>
            {days.map((day) => {
              const m = seed.mealSchedule?.find((x) => x.day === day);
              return (
                <label key={day}>
                  {day}
                  <textarea
                    name={day}
                    rows={2}
                    maxLength={300}
                    required
                    placeholder="e.g. Chicken karahi, two rotis and cucumber raita"
                    defaultValue={m?.description || m?.meal?.name}
                  />
                </label>
              );
            })}
            <label>
              Delivery address
              <input
                name="address"
                required
                maxLength={600}
                defaultValue={
                  seed.deliveryAddress ||
                  user.corporateProfile?.companyAddress ||
                  user.address ||
                  ""
                }
              />
            </label>
            <label>
              Notes (optional)
              <textarea
                name="notes"
                maxLength={1500}
                defaultValue={seed.customerNotes}
                placeholder="Allergies, dietary preferences or delivery instructions"
              />
            </label>
            <button disabled={busy}>{busy ? "Saving…" : "Submit customization request"}</button>
          </form>
        </>
      )}
      <p role="status">{notice}</p>
      <h2>{admin ? "Customization requests" : "Your requests"}</h2>
      {loadError && <p role="alert">{loadError} <button type="button" onClick={load}>Retry</button></p>}
      {!loadError && !list.length && <p>No requests to display.</p>}
      {list.map((r) => (
        <Review
          key={r._id + r.updatedAt}
          r={r}
          admin={admin}
          refresh={() => load()}
          reuse={() => {
            edit({ ...r, _id: Date.now() });
            window.scrollTo(0, 0);
          }}
        />
      ))}
    </div>
  );
  if (admin) return content;
  return (
    <main className="customer-dashboard">
      {corp ? <Corporate /> : <Customer />}
      <section className="customer-dashboard-content">{content}</section>
    </main>
  );
}
