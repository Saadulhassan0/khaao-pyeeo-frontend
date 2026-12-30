import { useInitialLoad } from "../../hooks/useInitialLoad";
import CustomerSubscriptionSubscriptionCard from "./CustomerSubscriptionSubscriptionCard";
import RequestPanel from "../../components/subscriptions/RequestPanel";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, ShieldCheck, RefreshCw, ArrowRight } from "lucide-react";
import CustomerSidebar from "./CustomerSidebar";
import { apiRequest } from "../../services/apiClient";
import { useAuth } from "../../context/useAuth";
import "../../styles/layouts/customer.css";
import "../../styles/layouts/customer-subscription.css";

const statusLabels = {
  pending: "Pending",
  active: "Active",
  paused: "Paused",
  completed: "Completed",
  cancelled: "Cancelled",
  expired: "Expired",
};

function statusLabel(status) {
  if (!status) return "Pending";
  return statusLabels[String(status).toLowerCase()] || status;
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

export default function CustomerSubscriptionPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSubscriptions() {
    try {
      setLoading(true);
      setError("");
      const result = await apiRequest("/subscriptions/my");
      setSubscriptions(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Unable to load subscriptions.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadSubscriptions);

  function handlePayNow(subscription) {
    navigate("/payment-information", {
      state: {
        booking: {
          subscriptionId: subscription._id,
          reference: subscription.bookingReference || "",
          totalAmount: subscription.price,
          customer: user?.name || "",
        },
      },
    });
  }

  return (
    <main className="customer-dashboard">
      <CustomerSidebar />

      <section className="customer-dashboard-content">
        <header className="customer-welcome">
          <div>
            <h1>My Subscription</h1>
            <p>View your current and previous subscription details.</p>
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
            <p className="customer-subscription-note">Loading your subscriptions...</p>
          </section>
        )}

        {!loading && !error && subscriptions.length === 0 && (
          <section className="customer-subscription-card">
            <h2>No subscriptions found</h2>
            <p className="customer-subscription-note">
              Your submitted subscriptions will appear here after our team accepts your subscription
              request.
            </p>
          </section>
        )}

        {subscriptions.map((subscription) => {
          const label = statusLabel(subscription.status);
          const isActive = String(subscription.status || "").toLowerCase() === "active";
          const mealSchedule = Array.isArray(subscription.mealSchedule)
            ? subscription.mealSchedule
            : [];
          const paymentStatus = subscription.paymentStatus || "Pending";
          const canPay =
            !["cancelled", "completed", "expired"].includes(subscription.status) &&
            !subscription.order &&
            paymentStatus !== "Verified";

          return (
            <div key={subscription._id}>
              <CustomerSubscriptionSubscriptionCard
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
                  Payment status is updated separately after administrator verification.
                </p>
              </section>

              <section className="customer-subscription-card">
                <h2 className="customer-subscription-section-title">
                  <ShieldCheck size={20} />
                  Subscription Status
                </h2>

                <p className="customer-subscription-note">
                  Your subscription status is <strong>{label}</strong>.
                  {isActive
                    ? " Your subscription has been activated by the administrator."
                    : " Your subscription is awaiting administrator action."}
                </p>
              </section>
            </div>
          );
        })}
      </section>
    </main>
  );
}
