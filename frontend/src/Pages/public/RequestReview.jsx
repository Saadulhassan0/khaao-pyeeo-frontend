import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/apiClient";
export default function Review({ r, admin, refresh, reuse }) {
  const [error, setError] = useState(""),
    [saving, setSaving] = useState(false);
  async function review(e) {
    e.preventDefault();
    const status = e.nativeEvent.submitter?.value;
    if (!status) return;
    const inputs = new FormData(e.currentTarget);
    const price = inputs.get("price");
    if (["accepted", "quoted"].includes(status) && !price)
      return setError("Enter the total price.");
    setSaving(true);
    try {
      await apiRequest("/customization-requests/" + r._id, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          adminResponse: inputs.get("reply"),
          quotedPrice: price ? Number(price) : undefined,
        }),
      });
      refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }
  const phone = r.customer?.phone?.replace(/\D/g, "").replace(/^0(?=3)/, "92");
  return (
    <article className="kp-card" id={"record-" + r._id}>
      <small>
        {r.reference || r._id} · {new Date(r.createdAt).toLocaleDateString()} ·{" "}
        {r.status.toUpperCase()}
      </small>
      <h3>
        {r.companyName || r.customer?.name || r.customerType} · {r.duration} × {r.headcount}
      </h3>
      {admin && (
        <p>
          {r.customer?.name} · {r.customer?.email}{" "}
          {phone && (
            <a href={"https://wa.me/" + phone} target="_blank" rel="noreferrer">
              {r.customer.phone} ↗
            </a>
          )}
        </p>
      )}
      {r.mealSchedule.map((m) => (
        <div key={m.day}>
          <strong>{m.day}</strong> — {m.description || m.meal?.name}
        </div>
      ))}
      <p>Deliver to {r.deliveryAddress}</p>
      <p>{r.customerNotes}</p>
      {r.quotedPrice != null && <strong>PKR {r.quotedPrice.toLocaleString()}</strong>}
      {r.adminResponse && <p>Team reply — {r.adminResponse}</p>}
      {admin && r.status !== "accepted" && (
        <form onSubmit={review}>
          <label>
            Total price (PKR)
            <input
              name="price"
              type="number"
              min="0"
              step=".01"
              defaultValue={r.quotedPrice ?? ""}
            />
          </label>
          <label>
            Reply
            <textarea name="reply" maxLength={1800} defaultValue={r.adminResponse} />
          </label>
          <div role="alert">{error}</div>
          <button disabled={saving} value="accepted">
            Accept &amp; send price
          </button>
          <button disabled={saving} value="quoted">
            Quote only
          </button>
          <button disabled={saving} value="changes">
            Request changes
          </button>
          <button disabled={saving} value="rejected">
            Reject
          </button>
          <button disabled={saving} value="cancelled">
            Cancel
          </button>
        </form>
      )}
      {!admin &&
        (r.status === "accepted" ? (
          <Link
            to={
              r.customerType === "corporate" ? "/corporate/subscriptions" : "/customer/subscription"
            }
          >
            View subscription &amp; payment →
          </Link>
        ) : (
          <button onClick={reuse}>Edit as new request</button>
        ))}
    </article>
  );
}
