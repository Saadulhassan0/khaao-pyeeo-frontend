
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Building2,
  Users,
  Utensils,
  Truck,
  CalendarDays,
  ClipboardList,
  UserCircle,
  MessageSquare,
  LogOut,
} from "lucide-react";

import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";

// Corporate sidebar navigation connected to the existing Corporate pages.
const navigation = [
  { label: "Dashboard", path: "/corporate", icon: Building2, end: true },
  { label: "Company Profile", path: "/corporate/profile", icon: UserCircle },
  { label: "Corporate Subscription", path: "/corporate/subscription", icon: ClipboardList },
  { label: "Corporate Schedule", path: "/corporate/schedule", icon: CalendarDays },
  { label: "Buy Plans", path: "/corporate/buy-plans", icon: Utensils },
  { label: "Customization", path: "/corporate/customize", icon: Users },
  { label: "Complaints", path: "/corporate/complaints", icon: MessageSquare },
];

// Dashboard summary values remain placeholders until actual data is available.
const overviewStats = [
  { label: "Headcount", value: "Not available", icon: Users },
  { label: "Total Meals", value: "Not available", icon: Utensils },
  { label: "Delivered Meals", value: "Not available", icon: Truck },
  { label: "Remaining Meals", value: "Not available", icon: CalendarDays },
];

export default function CorporateDashboardPage() {
  // Provides navigation functionality for the Logout button.
  const navigate = useNavigate();

  // Redirects the corporate user to the login screen.
  function handleLogout() {
    navigate("/login");
  }

  return (
    <div className="customer-dashboard corporate-dashboard">

      {/* Sidebar containing navigation for the Corporate account. */}
      <aside className="customer-sidebar">

        {/* Project logo links back to the public homepage. */}
        <Link to="/" className="customer-brand">
          <img
            src="/images/khaao-pyeeo-logo.jpeg"
            alt="KHAAO PYEEO"
          />
        </Link>

        {/* NavLink highlights the currently selected Corporate page. */}
        <nav className="customer-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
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

        {/* Logout button returns the user to the login page. */}
        <button
          type="button"
          className="customer-nav-link customer-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main content area displays the Corporate dashboard overview. */}
      <main className="customer-dashboard-content corporate-content">

        {/* Dashboard heading and account introduction. */}
        <header className="corporate-welcome">
          <div>
            <p className="corporate-eyebrow">Corporate Account</p>
            <h1>Company Dashboard</h1>
            <p>Welcome to your KHAAO PYEEO corporate dashboard.</p>
          </div>

          <Building2 size={38} />
        </header>

        {/* Company details are placeholders until account data is available. */}
        <section className="corporate-company-card">
          <h2>Company Information</h2>

          <div className="corporate-info-grid">
            <div>
              <span>Company Name</span>
              <strong>Not available</strong>
            </div>

            <div>
              <span>Representative</span>
              <strong>Not available</strong>
            </div>
          </div>
        </section>

        {/* Summary cards display corporate account statistics. */}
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

        {/* Displays current subscription information for the company. */}
        <section className="corporate-subscription-card">
          <h2>Current Subscription</h2>

          <div className="corporate-subscription-grid">
            <div>
              <span>Subscription Type</span>
              <strong>Not available</strong>
            </div>

            <div>
              <span>Selected Plan</span>
              <strong>Not available</strong>
            </div>

            <div>
              <span>Next Delivery</span>
              <strong>To be confirmed</strong>
            </div>

            <div>
              <span>Subscription Status</span>
              <strong className="corporate-pending-status">
                Not available
              </strong>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
