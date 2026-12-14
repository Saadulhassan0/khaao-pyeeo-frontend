
import { useEffect, useMemo, useState } from "react";
import { Search, ClipboardList, Save } from "lucide-react";
import {
  getRecords,
  updateRecord,
  DATA_UPDATED_EVENT,
} from "../../services/dataService";
import "../../styles/layouts/admin-subscriptions.css";

function AdminSubscriptionsPage() {
  // Load all saved subscriptions from the shared frontend data service.
  const [subscriptions, setSubscriptions] = useState(() =>
    getRecords("subscriptions")
  );

  // Store the search text and selected status filter.
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Refresh records when another page changes shared subscription data.
  useEffect(() => {
    function refreshSubscriptions() {
      setSubscriptions(getRecords("subscriptions"));
    }

    window.addEventListener(DATA_UPDATED_EVENT, refreshSubscriptions);
    window.addEventListener("storage", refreshSubscriptions);

    return () => {
      window.removeEventListener(DATA_UPDATED_EVENT, refreshSubscriptions);
      window.removeEventListener("storage", refreshSubscriptions);
    };
  }, []);

  // Filter subscriptions by customer, plan, reference, and status.
  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((subscription) => {
      const searchableText = [
        subscription.id,
        subscription.bookingReference,
        subscription.customer,
        subscription.customerEmail,
        subscription.subscriptionType,
        subscription.planName,
        subscription.customSummary,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || subscription.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [subscriptions, search, statusFilter]);

  // Update dates and status in the shared subscription collection.
  function handleUpdate(subscriptionId, field, value) {
    const saved = updateRecord("subscriptions", subscriptionId, {
      [field]: value,
    });

    if (saved) {
      setSubscriptions(getRecords("subscriptions"));
    }
  }

  return (
    <div className="admin-subscriptions-page">
      {/* Display the subscription management heading and total count. */}
      <header className="admin-subscriptions-header">
        <div>
          <h1>Subscription Management</h1>
          <p>Manage customer subscriptions, dates, and activation.</p>
        </div>

        <div className="admin-subscriptions-count">
          <span>Total Subscriptions</span>
          <strong>{subscriptions.length}</strong>
        </div>
      </header>

      <section className="admin-subscriptions-panel">
        {/* Provide search and status filtering controls. */}
        <div className="admin-subscriptions-toolbar">
          <div className="admin-subscriptions-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search customer, subscription or booking..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Active">Active</option>
            <option value="Expired">Expired</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Display subscription records and editable admin controls. */}
        <div className="admin-subscriptions-table-wrap">
          <table className="admin-subscriptions-table">
            <thead>
              <tr>
                <th>Subscription ID</th>
                <th>Customer</th>
                <th>Subscription Type</th>
                <th>Plan</th>
                <th>Duration</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Price</th>
                <th>Payment Status</th>
                <th>Subscription Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredSubscriptions.map((subscription) => (
                <tr key={subscription.id}>
                  <td>{subscription.id}</td>
                  <td>
                    <strong>{subscription.customer}</strong>
                    <br />
                    <small>{subscription.customerEmail}</small>
                  </td>
                  <td>{subscription.subscriptionType}</td>
                  <td>
                    {subscription.subscriptionType === "Custom"
                      ? "Custom Subscription"
                      : subscription.planName || "Not provided"}
                  </td>
                  <td>{subscription.duration || "Not provided"}</td>

                  {/* Let the administrator select the subscription start date. */}
                  <td>
                    <input
                      type="date"
                      value={subscription.startDate || ""}
                      onChange={(event) =>
                        handleUpdate(
                          subscription.id,
                          "startDate",
                          event.target.value
                        )
                      }
                      aria-label="Subscription start date"
                    />
                  </td>

                  {/* Let the administrator select the subscription end date. */}
                  <td>
                    <input
                      type="date"
                      min={subscription.startDate || undefined}
                      value={subscription.endDate || ""}
                      onChange={(event) =>
                        handleUpdate(
                          subscription.id,
                          "endDate",
                          event.target.value
                        )
                      }
                      aria-label="Subscription end date"
                    />
                  </td>

                  <td>{subscription.price ?? "Not provided"}</td>

                  {/* Display payment status separately from subscription status. */}
                  <td>
                    <span className="subscription-payment-status">
                      {subscription.paymentStatus || "Pending"}
                    </span>
                  </td>

                  {/* Allow the administrator to activate or update the subscription. */}
                  <td>
                    <select
                      className="subscription-status"
                      value={subscription.status || "Pending"}
                      onChange={(event) =>
                        handleUpdate(
                          subscription.id,
                          "status",
                          event.target.value
                        )
                      }
                      aria-label="Subscription status"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Active">Active</option>
                      <option value="Expired">Expired</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}

              {/* Display an empty state when there are no matching records. */}
              {filteredSubscriptions.length === 0 && (
                <tr>
                  <td colSpan="10">
                    <div className="admin-subscriptions-empty">
                      <ClipboardList size={34} />
                      <h3>No subscription records found</h3>
                      <p>
                        Customer subscriptions will appear here after checkout.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Explain how the administrator should manage subscription dates. */}
        <p className="customer-subscription-note">
          Select the start and end dates, then choose Active when the
          subscription is ready. Payment verification is managed separately.
        </p>
      </section>
    </div>
  );
}

export default AdminSubscriptionsPage;
