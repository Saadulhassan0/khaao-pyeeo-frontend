import Today from "./Today";
import { Link } from "react-router-dom";
import { ShieldCheck, ArrowRight, RefreshCw, MailWarning } from "lucide-react";

export default function CustomerOverview({
  statusLabel,
  durationLabel,
  user,
  loading,
  error,
  verifyMessage,
  verifying,
  loadDashboard,
  handleResendVerification,
  activeSubscription,
  planLabel,
  dashboardStats,
  subscriptions, deliveries, planImage,
}) {
  return (
    <section className="customer-dashboard-content">
      <header className="customer-welcome">
        <div>
          <h1>Welcome, Customer!</h1>
          <p>Here is your account overview.</p>
        </div>
        <button
          type="button"
          className="customer-dashboard-refresh"
          onClick={loadDashboard}
          disabled={loading}
          aria-label="Refresh dashboard"
        >
          <RefreshCw size={16} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </header>

      {user && user.isEmailVerified === false && (
        <section className="verify-email-banner" role="status">
          <MailWarning size={20} />
          <div>
            <strong>Please verify your email address.</strong>
            <p>We sent a verification link to your email. Verify to unlock all account features.</p>
            <div className="verify-email-actions">
              <button
                type="button"
                className="verify-email-button"
                onClick={handleResendVerification}
                disabled={verifying}
              >
                {verifying ? "Sending..." : "Resend Verification Email"}
              </button>
              {verifyMessage && (
                <span className="verify-email-banner-message">{verifyMessage}</span>
              )}
            </div>
          </div>
        </section>
      )}

      {error && (
        <p className="customer-welcome" role="alert" style={{ color: "#c62828" }}>
          {error}
        </p>
      )}

      <Today subscriptions={subscriptions} deliveries={deliveries}/>
      <section className="customer-stats">
        {dashboardStats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className="customer-stat-card" key={stat.title}>
              <div className="customer-stat-icon">
                <Icon size={22} />
              </div>
              <div>
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
              </div>
            </article>
          );
        })}
      </section>

      <section className="customer-current-plan">
        <div className="customer-section-heading">
          <h2>Current Plan</h2>
          {activeSubscription && (
            <span className="customer-plan-status">
              <ShieldCheck size={15} />
              {statusLabel(activeSubscription.status)}
            </span>
          )}
        </div>

        {loading ? (
          <div className="customer-plan-card">
            <div className="customer-plan-information">
              <p>Loading your current plan...</p>
            </div>
          </div>
        ) : activeSubscription ? (
          <article className="customer-plan-card">
            <img src={planImage} alt="Current meal plan" className="customer-plan-image" />

            <div className="customer-plan-information">
              <h3>{planLabel}</h3>
              <p>{durationLabel(activeSubscription.duration)}</p>
              <p>Monday to Friday</p>
              <p>Meals are scheduled for weekdays only.</p>

              <Link to="/customer/subscription" className="customer-view-button">
                View Details
                <ArrowRight size={17} />
              </Link>
            </div>
          </article>
        ) : (
          <article className="customer-plan-card">
            <div className="customer-plan-information">
              <h3>No active plan yet</h3>
              <p>Browse our plans or check whether your subscription request has been accepted.</p>

              <Link to="/customer/buy-plans" className="customer-view-button">
                Browse Plans
                <ArrowRight size={17} />
              </Link>
            </div>
          </article>
        )}
      </section>
    </section>
  );
}
