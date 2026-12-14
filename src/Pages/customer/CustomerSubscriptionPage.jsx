
import { useEffect, useState } from "react";
import {
  CalendarDays,
  CreditCard,
  ShieldCheck,
  Clock,
} from "lucide-react";

// Import the shared customer navigation.
import CustomerSidebar from "./CustomerSidebar";

// Import the logged-in customer information.
import { useAuth } from "../../context/AuthContext";

// Import the shared frontend data service.
import {
  getRecords,
  DATA_UPDATED_EVENT,
} from "../../services/dataService";

// Import the existing customer page styles.
import "../../styles/layouts/customer.css";
import "../../styles/layouts/customer-subscription.css";

export default function CustomerSubscriptionPage() {
  // Identify the currently logged-in customer.
  const { user } = useAuth();

  // Load all saved subscription records.
  const [subscriptions, setSubscriptions] = useState(() =>
    getRecords("subscriptions")
  );

  // Refresh the list when the shared subscription data changes.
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

  // Display only records belonging to the logged-in customer.
  const customerSubscriptions = subscriptions.filter((subscription) => {
    const savedEmail = subscription.customerEmail || subscription.email || "";
    const savedCustomerId = subscription.customerId || "";

    const emailMatches =
      savedEmail.toLowerCase() === (user?.email || "").toLowerCase();

    const idMatches =
      savedCustomerId !== "" && savedCustomerId === user?.id;

    return emailMatches || idMatches;
  });

  return (
    <main className="customer-dashboard">
      {/* Keep the shared sidebar visible on the customer page. */}
      <CustomerSidebar />

      <section className="customer-dashboard-content">
        {/* Display the page heading. */}
        <header className="customer-welcome">
          <h1>My Subscription</h1>
          <p>View your current and previous subscription details.</p>
        </header>

        {/* Explain when the customer has no subscription records. */}
        {customerSubscriptions.length === 0 && (
          <section className="customer-subscription-card">
            <h2>No subscriptions found</h2>
            <p className="customer-subscription-note">
              Your submitted subscriptions will appear here after you complete
              the booking process using this account.
            </p>
          </section>
        )}

        {/* Display each subscription associated with this customer. */}
        {customerSubscriptions.map((subscription) => (
          <div key={subscription.id}>
            <section className="customer-subscription-card">
              {/* Display the plan and its current status. */}
              <div className="customer-subscription-heading">
                <div>
                  <span className="customer-subscription-label">
                    SUBSCRIPTION
                  </span>

                  <h2>
                    {subscription.subscriptionType === "Custom"
                      ? "Custom Subscription"
                      : subscription.planName || "Selected Plan"}
                  </h2>

                  <p>{subscription.subscriptionType || "Predefined"}</p>

                  <small>
                    Booking Reference:{" "}
                    {subscription.bookingReference || "Not provided"}
                  </small>
                </div>

                <span className="customer-subscription-status">
                  <Clock size={15} />
                  {subscription.status || "Pending"}
                </span>
              </div>

              {/* Display the meal schedule information. */}
              <div className="customer-subscription-meals">
                <CalendarDays size={22} />
                <div>
                  <strong>
                    {subscription.duration || "Duration to be confirmed"}
                  </strong>
                  <p>Monday to Friday, where applicable.</p>
                </div>
              </div>

              {/* Display subscription dates and price. */}
              <div className="customer-subscription-details">
                <article>
                  <span>Duration</span>
                  <strong>{subscription.duration || "Not provided"}</strong>
                </article>

                <article>
                  <span>Start Date</span>
                  <strong>
                    {subscription.startDate || "To be confirmed"}
                  </strong>
                </article>

                <article>
                  <span>End Date</span>
                  <strong>
                    {subscription.endDate || "To be confirmed"}
                  </strong>
                </article>

                <article>
                  <span>Price</span>
                  <strong>
                    {subscription.price ?? "To be confirmed"}
                  </strong>
                </article>
              </div>
            </section>

            {/* Show payment status without changing it when subscription is activated. */}
            <section className="customer-subscription-card">
              <h2 className="customer-subscription-section-title">
                <CreditCard size={20} />
                Payment Information
              </h2>

              <div className="customer-subscription-payment">
                <span>Payment Status</span>
                <strong className="customer-payment-pending">
                  {subscription.paymentStatus || "Pending"}
                </strong>
              </div>

              <p className="customer-subscription-note">
                Payment status is updated separately after administrator
                verification.
              </p>
            </section>

            {/* Display the latest subscription activation information. */}
            <section className="customer-subscription-card">
              <h2 className="customer-subscription-section-title">
                <ShieldCheck size={20} />
                Subscription Status
              </h2>

              <p className="customer-subscription-note">
                Your subscription status is{" "}
                <strong>{subscription.status || "Pending"}</strong>.
                {subscription.status === "Active"
                  ? " Your subscription has been activated by the administrator."
                  : " Your subscription is awaiting administrator action."}
              </p>
            </section>
          </div>
        ))}
      </section>
    </main>
  );
}
