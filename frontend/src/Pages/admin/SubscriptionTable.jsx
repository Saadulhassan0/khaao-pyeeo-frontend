import { ClipboardList } from "lucide-react";

export default function SubscriptionTable({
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
                    value={dateInputValue(subscription.startDate)}
                    onChange={(event) =>
                      handleUpdate(subscription._id, {
                        startDate: event.target.value || null,
                      })
                    }
                    aria-label="Subscription start date"
                  />
                </td>

                <td>
                  <input
                    type="date"
                    value={dateInputValue(subscription.endDate)}
                    min={dateInputValue(subscription.startDate) || undefined}
                    onChange={(event) =>
                      handleUpdate(subscription._id, {
                        endDate: event.target.value || null,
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
                    <option value="pending">Pending</option>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="completed">Completed</option>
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
