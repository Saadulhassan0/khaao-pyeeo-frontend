
// React state manages the subscription form values and feedback message.
import { useState } from "react";

// Router components support sidebar navigation and logout redirection.
import { Link, NavLink, useNavigate } from "react-router-dom";

// Icons identify navigation items and subscription sections.
import {
  Building2,
  UserCircle,
  ClipboardList,
  CalendarDays,
  Utensils,
  Users,
  MessageSquare,
  CreditCard,
  LogOut,
} from "lucide-react";

// Import the existing authentication hook for logout.
import { useAuth } from "../../context/AuthContext";

// Import shared dashboard styles and this page's subscription styles.
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import "../../styles/layouts/corporate-subscription.css";

// Keep the sidebar links consistent across corporate pages.
const navigation = [
  { label: "Dashboard", path: "/corporate", icon: Building2 },
  { label: "Company Profile", path: "/corporate/profile", icon: UserCircle },
  { label: "Corporate Subscription", path: "/corporate/subscription", icon: ClipboardList },
  { label: "Corporate Schedule", path: "/corporate/schedule", icon: CalendarDays },
  { label: "Buy Plans", path: "/corporate/buy-plans", icon: Utensils },
  { label: "Customization", path: "/corporate/customize", icon: Users },
  { label: "Complaints", path: "/corporate/complaints", icon: MessageSquare },
];

export default function CorporateSubscriptionPage() {
  // Store the selected subscription details in local component state.
  const [subscriptionType, setSubscriptionType] = useState("");
  const [planName, setPlanName] = useState("");
  const [duration, setDuration] = useState("");
  const [headcount, setHeadcount] = useState(3);
  const [message, setMessage] = useState("");

  // Access the existing authentication context and navigation helper.
  const navigate = useNavigate();
  const { logout } = useAuth();

  // Validate the selected options before showing the local save message.
  const handleSubmit = (event) => {
    event.preventDefault();

    if (!subscriptionType || !duration) {
      setMessage("Please select a subscription type and duration.");
      return;
    }

    if (subscriptionType === "predefined" && !planName) {
      setMessage("Please select a predefined plan.");
      return;
    }

    setMessage("Subscription details saved for this session.");
  };

  // End the current login session and return to the login page.
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="customer-dashboard corporate-dashboard">
      {/* Corporate sidebar provides navigation between account pages. */}
      <aside className="customer-sidebar">
        {/* Logo links back to the corporate dashboard. */}
        <Link to="/corporate" className="customer-brand">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO" />
        </Link>

        {/* Highlight the current corporate subscription page. */}
        <nav className="customer-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/corporate"}
                className={({ isActive }) =>
                  `customer-nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout uses the project's existing authentication function. */}
        <button
          type="button"
          className="customer-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main area displays subscription details and payment information. */}
      <main className="customer-dashboard-content corporate-subscription-content">
        {/* Page heading introduces the subscription section. */}
        <header className="corporate-subscription-header">
          <div>
            <p>Corporate Account</p>
            <h1>Corporate Subscription</h1>
            <span>Review your company's subscription details.</span>
          </div>
          <ClipboardList size={38} />
        </header>

        {/* Subscription form captures the selected plan and duration. */}
        <section className="corporate-subscription-panel">
          <h2>Subscription Information</h2>

          <form onSubmit={handleSubmit}>
            <div className="corporate-subscription-fields">
              {/* Choose between a predefined plan and customization. */}
              <div className="corporate-subscription-field">
                <label htmlFor="subscriptionType">Subscription Type</label>
                <select
                  id="subscriptionType"
                  value={subscriptionType}
                  onChange={(event) => {
                    setSubscriptionType(event.target.value);
                    setPlanName("");
                    setMessage("");
                  }}
                  required
                >
                  <option value="">Select subscription type</option>
                  <option value="predefined">Predefined Plan</option>
                  <option value="custom">Customization</option>
                </select>
              </div>

              {/* Show the predefined plan selector when applicable. */}
              {subscriptionType === "predefined" && (
                <div className="corporate-subscription-field">
                  <label htmlFor="planName">Selected Plan</label>
                  <select
                    id="planName"
                    value={planName}
                    onChange={(event) => setPlanName(event.target.value)}
                    required
                  >
                    <option value="">Select a plan</option>
                    <option value="Basic">Basic</option>
                    <option value="Standard">Standard</option>
                    <option value="Premium">Premium</option>
                  </select>
                </div>
              )}

              {/* Display the custom subscription label for customization. */}
              {subscriptionType === "custom" && (
                <div className="corporate-subscription-field">
                  <label htmlFor="customPlanName">Selected Plan</label>
                  <input
                    id="customPlanName"
                    value="Custom Subscription"
                    readOnly
                  />
                </div>
              )}

              {/* Select the weekly or monthly subscription duration. */}
              <div className="corporate-subscription-field">
                <label htmlFor="duration">Subscription Duration</label>
                <select
                  id="duration"
                  value={duration}
                  onChange={(event) => {
                    setDuration(event.target.value);
                    setMessage("");
                  }}
                  required
                >
                  <option value="">Select duration</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>

              {/* Keep the existing minimum corporate headcount of three. */}
              <div className="corporate-subscription-field">
                <label htmlFor="headcount">Company Headcount</label>
                <input
                  id="headcount"
                  type="number"
                  min="3"
                  value={headcount}
                  onChange={(event) =>
                    setHeadcount(Math.max(3, Number(event.target.value)))
                  }
                  required
                />
                <small>Minimum required headcount: 3 people.</small>
              </div>
            </div>

            {/* Show validation feedback or the local save confirmation. */}
            {message && (
              <p className="corporate-subscription-message" role="status">
                {message}
              </p>
            )}

            {/* Save the selected details in local component state only. */}
            <button type="submit" className="corporate-subscription-button">
              Save Subscription Details
            </button>
          </form>
        </section>

        {/* Pricing remains unconfirmed until official rates are provided. */}
        <section className="corporate-pricing-panel">
          <h2>Subscription Price Summary</h2>

          <div className="corporate-pricing-row">
            <span>Per-person Price</span>
            <strong>To be confirmed</strong>
          </div>

          <div className="corporate-pricing-row">
            <span>Headcount</span>
            <strong>{headcount} people</strong>
          </div>

          <div className="corporate-pricing-row">
            <span>Base Price</span>
            <strong>To be confirmed</strong>
          </div>

          <div className="corporate-pricing-row">
            <span>Corporate Discount</span>
            <strong>To be confirmed</strong>
          </div>

          <div className="corporate-pricing-total">
            <span>Final Price</span>
            <strong>To be confirmed</strong>
          </div>
        </section>

        {/* Payment status remains pending until verification is implemented. */}
        <section className="corporate-payment-panel">
          <div>
            <CreditCard size={23} />
            <h2>Payment Status</h2>
          </div>
          <span className="corporate-payment-pending">
            Pending Confirmation
          </span>
          <p>
            Your payment status will be updated after the required
            verification.
          </p>
        </section>
      </main>
    </div>
  );
}
