import { useInitialLoad } from "../../hooks/useInitialLoad";
import CorporateSubscriptionsListSubscriptionCard from "./CorporateSubscriptionsListSubscriptionCard";
import RequestPanel from "../../components/subscriptions/RequestPanel";
import CorporateSidebar from "./CorporateSidebar";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { RefreshCw, CreditCard, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import "../../styles/layouts/customer-subscription.css";

const statusLabels = {
  pending: "Pending",
  active: "Active",
  paused: "Paused",
  completed: "Completed",
  cancelled: "Cancelled",
  expired: "Expired",
};

function statusLabel(value) {
  if (!value) return "Pending";
  return statusLabels[String(value).toLowerCase()] || value;
}

function formatDate(value) {
  if (!value) return "To be confirmed";
  try {
    return new Date(value).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return String(value);
  }
}

export default function CorporateSubscriptionsListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSubscriptions(background = false) {
    try {
      if (background !== true) setLoading(true);
      setError("");
      const result = await apiRequest("/subscriptions/my");
      setSubscriptions(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Unable to load subscriptions.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadSubscriptions, true);

  function handlePayNow(subscription) {
    navigate("/payment-information", {
      state: {
        booking: {
          subscriptionId: subscription._id,
          reference: subscription.bookingReference || "",
          totalAmount: subscription.price,
          customer: user?.corporateProfile?.companyName || "",
        },
      },
    });
  }

  return (
    <div className="customer-dashboard corporate-dashboard">
      <CorporateSidebar />

      <main className="customer-dashboard-content">
        <header className="customer-welcome">
          <div>
            <h1>My Subscriptions</h1>
            <p>View your company's current and previous subscriptions.</p>
          </div>
          <button
            type="button"
            className="customer-subscription-refresh"
            onClick={loadSubscriptions}
            disabled={loading}
            aria-label="Refresh subscriptions"
          >
            <RefreshCw size={17} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </header>
        <RequestPanel />

        {error && (
          <section className="customer-subscription-card">
            <p className="customer-subscription-note" role="alert">
              {error}
            </p>
          </section>
        )}

        {loading && !error && (
          <section className="customer-subscription-card">
            <p className="customer-subscription-note">Loading subscriptions...</p>
          </section>
        )}

        {!loading && !error && subscriptions.length === 0 && (
          <section className="customer-subscription-card">
            <h2>No subscriptions yet</h2>
            <p className="customer-subscription-note">
              Choose a meal plan for your team to get started.
            </p>
            <Link to="/corporate/buy-plans" className="customer-view-button">
              Browse plans
              <ArrowRight size={17} />
            </Link>
          </section>
        )}

        {subscriptions.map((subscription) => {
          const awaiting = subscription.status === "pending" && subscription.paymentStatus !== "Verified";
          const label = awaiting ? "Awaiting payment" : statusLabel(subscription.status);
          const paymentStatus = subscription.paymentStatus || "Pending";
          const canPay =
            !["cancelled", "completed", "expired"].includes(subscription.status) &&
            !subscription.order &&
            paymentStatus !== "Verified";
          const mealSchedule = Array.isArray(subscription.mealSchedule)
            ? subscription.mealSchedule
            : [];

          return (
            <div id={"record-"+subscription._id} key={subscription._id}>
              <CorporateSubscriptionsListSubscriptionCard
                formatDate={formatDate}
                subscription={subscription}
                label={label}
                mealSchedule={mealSchedule}
              />

              <section className="customer-subscription-card">
                <h2 className="customer-subscription-section-title">
                  <CreditCard size={20} />
                  Payment Information
                </h2>

                <div className="customer-subscription-payment">
                  <span>Payment Status</span>
                  <strong className="customer-payment-pending">{paymentStatus}</strong>
                </div>

                {canPay && (
                  <button
                    type="button"
                    className="subscription-pay-button"
                    onClick={() => handlePayNow(subscription)}
                  >
                    Pay Now
                    <ArrowRight size={16} />
                  </button>
                )}

                <p className="customer-subscription-note">
                  {awaiting
                    ? "Your subscription and delivery dates start when the administrator verifies payment."
                    : "The administrator reviews payment proof on the Payments page."}
                </p>
              </section>
            </div>
          );
        })}
      </main>
    </div>
  );
}
