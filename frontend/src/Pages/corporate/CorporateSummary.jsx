import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function CorporateSummary({
  dashboard,
  subscription,
  formatDate,
  overviewStats,
  handlePayNow,
}) {
  return (
    <>
      <section className="corporate-company-card">
        <h2>Company Information</h2>

        <div className="corporate-info-grid">
          <div>
            <span>Company Name</span>
            <strong>{dashboard.company?.companyName || "Not provided"}</strong>
          </div>

          <div>
            <span>Representative</span>
            <strong>{dashboard.company?.representativeName || "Not provided"}</strong>
          </div>
        </div>
      </section>

      <section className="corporate-stats-grid">
        {overviewStats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className="corporate-stat-card" key={stat.label}>
              <div className="corporate-stat-icon">
                <Icon size={23} />
              </div>

              <div>
                <p>{stat.label}</p>
                <h3>{stat.value}</h3>
              </div>
            </article>
          );
        })}
      </section>

      <section className="corporate-subscription-card">
        <h2>Current Subscription</h2>

        {subscription ? (
          <>
            <div className="corporate-subscription-grid">
              <div>
                <span>Subscription Type</span>
                <strong>{subscription.subscriptionType || "Not available"}</strong>
              </div>

              <div>
                <span>Selected Plan</span>
                <strong>{subscription.planName || "Custom"}</strong>
              </div>

              <div>
                <span>Next Delivery</span>
                <strong>{formatDate(dashboard.nextDelivery)}</strong>
              </div>

              <div>
                <span>Subscription Status</span>
                <strong className="corporate-pending-status">
                  {subscription.status || "Not available"}
                </strong>
              </div>
            </div>

            <div className="corporate-subscription-actions">
              <Link to="/corporate/subscriptions" className="customer-view-button">
                View All Subscriptions
                <ArrowRight size={16} />
              </Link>

              {!["cancelled", "completed", "expired"].includes(subscription.status) &&
                !subscription.order &&
                subscription.paymentStatus !== "Verified" && (
                  <button type="button" className="subscription-pay-button" onClick={handlePayNow}>
                    Pay Now
                    <ArrowRight size={16} />
                  </button>
                )}
            </div>
          </>
        ) : (
          <p>No subscription has been created for this company yet.</p>
        )}
      </section>
    </>
  );
}
