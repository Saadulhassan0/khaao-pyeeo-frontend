
// React state manages the complaint form and local complaint history.
import { useState } from "react";

// Router components handle sidebar navigation and logout redirection.
import { Link, NavLink, useNavigate } from "react-router-dom";

// Icons provide visual labels for navigation and complaint sections.
import {
  Building2,
  UserCircle,
  ClipboardList,
  CalendarDays,
  Utensils,
  Users,
  MessageSquare,
  MessageSquareWarning,
  Send,
  LogOut,
} from "lucide-react";

// Import the existing authentication hook for logout.
import { useAuth } from "../../context/AuthContext";

// Import shared dashboard styles and complaint page styles.
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import "../../styles/layouts/corporate-complaints.css";

// Keep corporate navigation consistent across all corporate pages.
const navigation = [
  { label: "Dashboard", path: "/corporate", icon: Building2 },
  { label: "Company Profile", path: "/corporate/profile", icon: UserCircle },
  {
    label: "Corporate Subscription",
    path: "/corporate/subscription",
    icon: ClipboardList,
  },
  {
    label: "Corporate Schedule",
    path: "/corporate/schedule",
    icon: CalendarDays,
  },
  { label: "Buy Plans", path: "/corporate/buy-plans", icon: Utensils },
  { label: "Customization", path: "/corporate/customize", icon: Users },
  { label: "Complaints", path: "/corporate/complaints", icon: MessageSquare },
];

// Preserve the complaint categories from the existing project.
const categories = [
  "Meal Quality",
  "Delivery",
  "Subscription",
  "Payment",
  "Other",
];

export default function CorporateComplaintsPage() {
  // Store the selected category and complaint description.
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  // Store submitted complaints locally until backend integration.
  const [complaints, setComplaints] = useState([]);

  // Display validation and submission feedback.
  const [message, setMessage] = useState("");

  // Access the existing logout function and navigation helper.
  const navigate = useNavigate();
  const { logout } = useAuth();

  // Validate and add a new complaint to the local history.
  const handleSubmit = (event) => {
    event.preventDefault();

    if (!category || !description.trim()) {
      setMessage("Please select a category and enter your complaint.");
      return;
    }

    // Create a local complaint record with a pending status.
    const newComplaint = {
      id: `CMP-${Date.now()}`,
      category,
      description: description.trim(),
      date: new Date().toLocaleDateString(),
      status: "Pending",
    };

    // Add the newest complaint to the top of the history.
    setComplaints((previous) => [newComplaint, ...previous]);

    // Reset the form after successful local submission.
    setCategory("");
    setDescription("");
    setMessage("Your complaint has been submitted successfully.");
  };

  // End the current login session and return to the login page.
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="customer-dashboard corporate-dashboard">
      {/* Sidebar contains the logo and corporate navigation links. */}
      <aside className="customer-sidebar">
        {/* Logo links back to the corporate dashboard. */}
        <Link to="/corporate" className="customer-brand">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO" />
        </Link>

        {/* Highlight the currently active corporate page. */}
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

        {/* Logout uses the existing authentication context. */}
        <button
          type="button"
          className="customer-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main content contains the complaint form and history. */}
      <main className="customer-dashboard-content">
        {/* Page heading introduces the corporate complaints section. */}
        <header className="corporate-complaints-header">
          <span>CORPORATE ACCOUNT</span>
          <h1>Complaints</h1>
          <p>
            Submit an issue or review your company's previous complaints.
          </p>
        </header>

        {/* Complaint form allows the company to report an issue. */}
        <section className="corporate-complaint-form-card">
          <div className="corporate-complaint-title">
            <MessageSquareWarning size={23} />
            <h2>Submit a Complaint</h2>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Complaint category selector. */}
            <label htmlFor="corporate-complaint-category">
              Complaint Category
            </label>
            <select
              id="corporate-complaint-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setMessage("");
              }}
              required
            >
              <option value="">Select a category</option>
              {categories.map((item) => (
                <option value={item} key={item}>
                  {item}
                </option>
              ))}
            </select>

            {/* Text area captures the complaint details. */}
            <label htmlFor="corporate-complaint-description">
              Complaint Description
            </label>
            <textarea
              id="corporate-complaint-description"
              rows="5"
              placeholder="Describe the issue you are experiencing..."
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setMessage("");
              }}
              required
            />

            {/* Display form validation or submission feedback. */}
            {message && (
              <p className="corporate-complaint-message" role="status">
                {message}
              </p>
            )}

            {/* Submit the complaint to local component state. */}
            <button type="submit" className="corporate-complaint-submit">
              <Send size={17} />
              Submit Complaint
            </button>
          </form>
        </section>

        {/* Complaint history displays records submitted in this session. */}
        <section className="corporate-complaint-history">
          <div className="corporate-complaint-title">
            <ClipboardList size={23} />
            <h2>Complaint History</h2>
          </div>

          {/* Show an empty state until a complaint is submitted. */}
          {complaints.length === 0 ? (
            <div className="corporate-complaint-empty">
              <MessageSquareWarning size={32} />
              <h3>No Complaints Yet</h3>
              <p>Your submitted complaints will appear here.</p>
            </div>
          ) : (
            /* Render each submitted complaint as a history item. */
            <div className="corporate-complaint-list">
              {complaints.map((complaint) => (
                <article
                  className="corporate-complaint-item"
                  key={complaint.id}
                >
                  <div className="corporate-complaint-item-heading">
                    <h3>{complaint.category}</h3>
                    <span>{complaint.status}</span>
                  </div>

                  <p>{complaint.description}</p>

                  <small>
                    {complaint.id} · Submitted {complaint.date}
                  </small>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
