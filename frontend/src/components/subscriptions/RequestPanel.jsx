import {PlanMenu} from "../../Pages/public/PlanMenu";
import { useInitialLoad } from "../../hooks/useInitialLoad";
import { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/apiClient";
import "./requests.css";

function Decision({ request, menus, refresh }) {
  const [menuId, setMenu] = useState(request.menu?._id || "");
  const [price, setPrice] = useState(request.quotedPrice ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function decide(status) {
    setBusy(true);
    setError("");
    try {
      await apiRequest("/subscription-requests/" + request._id, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          menuId: menuId || undefined,
          quotedPrice: price === "" ? undefined : Number(price),
        }),
      });
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (!["pending", "quoted"].includes(request.status)) return null;
  if (request.order && request.mealSchedule?.[0]?.week)
    return <p>Menu reserved · Activates when payment is verified.</p>;
  return (
    <div className="request-actions">
      {request.subscriptionType === "predefined" ? (
        <select aria-label="Weekday menu" value={menuId} onChange={(e) => setMenu(e.target.value)}>
          <option value="">Select a weekday menu</option>
          {menus.map((menu) => (
            <option key={menu._id} value={menu._id}>
              {menu.name}
            </option>
          ))}
        </select>
      ) : (
        <input
          aria-label="Final price"
          placeholder="Final price in PKR"
          type="number"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      )}
      {request.subscriptionType === "custom" && (
        <button disabled={busy || price === ""} onClick={() => decide("quoted")}>
          Send quote
        </button>
      )}
      <button disabled={busy} onClick={() => decide("accepted")}>
        Accept
      </button>
      <button disabled={busy} onClick={() => decide("rejected")}>
        Reject
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export default function RequestPanel({ admin = false, onChange }) {
  const [rows, setRows] = useState([]);
  const [menus, setMenus] = useState([]);
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      setError("");
      const paths = admin
        ? ["/subscription-requests", "/menus"]
        : ["/subscription-requests/my", "/payments/my", "/orders/my"];
      const [requests, other, bookings] = await Promise.allSettled(
        paths.map((path) => apiRequest(path)),
      );
      if (requests.status === "fulfilled") setRows(requests.value.data.slice().reverse());
      if (other.status === "fulfilled") {
        if (admin) setMenus(other.value.menus);
        else setPayments(other.value.payments);
      }
      if (bookings?.status === "fulfilled") setOrders(bookings.value.data);
      const failure = [requests, other, bookings].find((r) => r?.status === "rejected");
      if (failure) setError(failure.reason.message);
    } catch (e) {
      setError(e.message);
    }
  }, [admin]);
  useInitialLoad(load, true);
  return (
    <section className="request-panel">
      <h2>Subscription requests</h2>
      {error && <p role="alert">{error}</p>}
      {!rows.length && !error && <p>No requests yet.</p>}
      {rows.map((r) => (
        <article id={"record-" + r._id} key={r._id}>
          <strong>
            {admin && r.customer?.name ? r.customer.name + " · " : ""}
            {r.planName || "Custom meals"} · {r.duration} · {r.status}
          </strong>
          <p>
            PKR {r.quotedPrice ?? r.estimatedPrice} · {r.headcount || r.portions || 1} serving(s) ·{" "}
            {r.deliveryAddress}
          </p>
          {r.customerNotes && <p>{r.customerNotes}</p>}
          {r.menu?.name && <p>{r.menu.name}</p>}
          {r.mealSchedule?.length>0 && <details>
            <summary>View meal schedule</summary>
            <PlanMenu rows={r.mealSchedule} monthly={r.duration==="monthly"}/>
          </details>}
          {admin && (
            <Decision
              request={r}
              menus={menus}
              refresh={async () => {
                await load();
                await onChange?.();
              }}
            />
          )}
        </article>
      ))}
      {!admin && (
        <>
          <h2>Orders and payments</h2>
          {orders.map((o) => (
            <article id={"record-" + o._id} key={o._id}>
              {o.reference} · PKR {o.totalAmount} · {o.paymentStatus}
              {["unpaid", "rejected"].includes(o.paymentStatus) &&
                o.status !== "cancelled" &&
                !payments.some(
                  (p) => p.bookingReference === o.reference && p.verificationStatus === "Pending",
                ) && (
                  <Link
                    to="/payment-information"
                    state={{ booking: { ...o, customer: o.contact?.name || "" } }}
                  >
                    {" "}
                    Submit payment
                  </Link>
                )}
            </article>
          ))}
          {payments.map((p) => (
            <p id={"record-" + p._id} key={p._id}>
              {p.bookingReference} · PKR {p.amount} · {p.verificationStatus} {p.adminNote}
            </p>
          ))}
        </>
      )}
    </section>
  );
}
