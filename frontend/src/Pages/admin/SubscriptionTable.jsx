import { ClipboardList } from "lucide-react";

export default function SubscriptionTable({
  today,
  subscriptions,
  loading,
  filteredSubscriptions,
  handleUpdate,
  dateInputValue,
  formatDate,
  daysRemaining,
}) {
  return (
    <table className="admin-subscriptions-table">
      <thead>
        <tr>
          <th>Booking Reference</th>
          <th>Customer</th>
          <th>Type</th>
          <th>Plan</th>
          <th>Duration</th>
          <th>Start Date</th>
          <th>End Date</th>
          <th>Price</th>
          <th>Payment</th>
          <th>Status</th>
          <th>Expired At</th>
        </tr>
      </thead>

      <tbody>
        {loading ? (
          <tr>
            <td colSpan="11">
              <div className="admin-subscriptions-empty">
                <p>Loading subscriptions...</p>
              </div>
            </td>
          </tr>
        ) : (
          filteredSubscriptions.map((subscription) => {
            const customerName =
              typeof subscription.customer === "object" && subscription.customer
                ? subscription.customer.name
                : subscription.customer || "—";
            const customerEmail =
              typeof subscription.customer === "object" && subscription.customer
                ? subscription.customer.email
                : "";
            const days = daysRemaining(subscription);
            const verified = subscription.paymentStatus === "Verified";
            const start = dateInputValue(subscription.startDate);
            const end = dateInputValue(subscription.endDate);
            const canActivate = verified && today && start && end && start < end && end > today;

            return (
              <tr id={"record-" + subscription._id} key={subscription._id}>
                <td>{subscription.bookingReference || subscription._id.slice(-8)}</td>
                <td>
                  <strong>{customerName}</strong>
                  {customerEmail && (
                    <>
                      <br />
                      <small>{customerEmail}</small>
                    </>
                  )}
                </td>
                <td>{subscription.customerType || "—"}</td>
                <td>
                  {subscription.subscriptionType === "custom"
                    ? "Custom Subscription"
                    : subscription.planName || "—"}
                </td>
                <td>{subscription.duration || "—"}</td>

                <td>
                  <input
                    type="date"
                    disabled={!verified}
                    required
                    value={start}
                    onChange={(event) =>
                      event.target.value && handleUpdate(subscription._id, {
                        startDate: event.target.value,
                      })
                    }
                    aria-label="Subscription start date"
                  />
                </td>

                <td>
                  <input
                    type="date"
                    disabled={!verified}
                    required
                    value={end}
                    min={start ? new Date(Date.parse(start)+86400000).toISOString().slice(0,10) : undefined}
                    onChange={(event) =>
                      event.target.value && handleUpdate(subscription._id, {
                        endDate: event.target.value,
                      })
                    }
                    aria-label="Subscription end date"
                  />
                  {days !== null && (
                    <small
                      style={{
                        display: "block",
                        marginTop: 4,
                        color: days < 0 ? "#c62828" : days <= 3 ? "#b26a00" : "#2e7d32",
                        fontWeight: 600,
                      }}
                    >
                      {days < 0
                        ? `Expired ${Math.abs(days)} day(s) ago`
                        : days === 0
                          ? "Expires today"
                          : `${days} day(s) remaining`}
                    </small>
                  )}
                </td>

                <td>{subscription.price ?? "—"}</td>

                <td>
                  <span
                    className={`subscription-payment-status ${
                      subscription.paymentStatus || "Pending"
                    }`}
                  >
                    {subscription.paymentStatus || "Pending"}
                  </span>
                </td>

                <td>
                  <select
                    className="subscription-status"
                    value={subscription.status || "pending"}
                    onChange={(event) =>
                      handleUpdate(subscription._id, {
                        status: event.target.value,
                      })
                    }
                    aria-label="Subscription status"
                  >
                    <option value="pending">{verified ? "Pending" : "Awaiting payment"}</option>
                    <option value="active" disabled={!canActivate}>Active</option>
                    <option value="paused" disabled={!verified}>Paused</option>
                    <option value="completed" disabled={!verified}>Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="expired">Expired</option>
                  </select>
                </td>

                <td>{subscription.expiredAt ? formatDate(subscription.expiredAt) : "—"}</td>
              </tr>
            );
          })
        )}

        {!loading && filteredSubscriptions.length === 0 && (
          <tr>
            <td colSpan="11">
              <div className="admin-subscriptions-empty">
                <ClipboardList size={34} />
                <h3>No subscription records found</h3>
                <p>
                  {subscriptions.length === 0
                    ? "Subscriptions appear here once a subscription request is accepted."
                    : "No subscriptions match your search or filter."}
                </p>
              </div>
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
