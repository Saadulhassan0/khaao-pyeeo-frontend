import { useInitialLoad } from "../../hooks/useInitialLoad";
import SubscriptionTable from "./SubscriptionTable";
import RequestPanel from "../../components/subscriptions/RequestPanel";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-subscriptions.css";

function AdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSubscriptions() {
    try {
      setLoading(true);
      const result = await apiRequest("/subscriptions");
      setSubscriptions(result.data || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load subscriptions.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadSubscriptions);

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((subscription) => {
      const customerName =
        typeof subscription.customer === "object" && subscription.customer
          ? subscription.customer.name
          : subscription.customer || "";
      const customerEmail =
        typeof subscription.customer === "object" && subscription.customer
          ? subscription.customer.email
          : "";

      const searchable = [
        subscription._id,
        subscription.bookingReference,
        customerName,
        customerEmail,
        subscription.companyName,
        subscription.subscriptionType,
        subscription.planName,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchable.includes(search.toLowerCase());
      const matchesStatus = statusFilter === "All" || subscription.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [subscriptions, search, statusFilter]);

  async function handleUpdate(subscriptionId, updates) {
    try {
      await apiRequest(`/subscriptions/${subscriptionId}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      });
      await loadSubscriptions();
    } catch (err) {
      setError(err.message || "Unable to update subscription.");
    }
  }

  function dateInputValue(dateString) {
    if (!dateString) return "";
    try {
      const d = new Date(dateString);
      if (Number.isNaN(d.getTime())) return "";
      return d.toISOString().slice(0, 10);
    } catch {
      return "";
    }
  }

  function formatDate(dateString) {
    if (!dateString) return "—";
    try {
      return new Date(dateString).toLocaleDateString("en-PK", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateString;
    }
  }

  function daysRemaining(subscription) {
    if (!subscription.endDate) return null;
    if (subscription.status !== "active") return null;
    const end = new Date(subscription.endDate).getTime();
    const now = Date.now();
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return diff;
  }

  return (
    <div className="admin-subscriptions-page">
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
      <RequestPanel admin onChange={loadSubscriptions} />

      <section className="admin-subscriptions-panel">
        <div className="admin-subscriptions-toolbar">
          <div className="admin-subscriptions-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search customer, plan or booking..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="All">All statuses</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        {error && <p className="admin-subscriptions-error">{error}</p>}

        <div className="admin-subscriptions-table-wrap">
          <SubscriptionTable
            subscriptions={subscriptions}
            loading={loading}
            filteredSubscriptions={filteredSubscriptions}
            handleUpdate={handleUpdate}
            dateInputValue={dateInputValue}
            formatDate={formatDate}
            daysRemaining={daysRemaining}
          />
        </div>

        <p className="customer-subscription-note">
          Set the start and end dates, then choose a status. Payment verification is managed on the
          Payments page.
        </p>
      </section>
    </div>
  );
}

export default AdminSubscriptionsPage;
