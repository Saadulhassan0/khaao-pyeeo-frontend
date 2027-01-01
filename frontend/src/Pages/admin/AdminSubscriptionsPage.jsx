import { useInitialLoad } from "../../hooks/useInitialLoad";
import SubscriptionTable from "./SubscriptionTable";
import RequestPanel from "../../components/subscriptions/RequestPanel";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-subscriptions.css";

function AdminSubscriptionsPage() {
  const [today, setToday] = useState("");
  const [subscriptions, setSubscriptions] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSubscriptions(background = false) {
    try {
      if (background !== true) setLoading(true);
      const result = await apiRequest("/subscriptions");
      setToday(dateInputValue(result.businessDate));
      setSubscriptions(result.data || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load subscriptions.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadSubscriptions, true);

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
    const now = Date.parse(today);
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
            today={today}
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
          Verify payment on the Payments page to start the subscription. To reactivate a paid plan,
          set both dates and choose an end date after today. The end date is excluded from delivery.
        </p>
      </section>
    </div>
  );
}

export default AdminSubscriptionsPage;
