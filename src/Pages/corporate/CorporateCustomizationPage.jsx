
// React state manages the custom subscription form.
import { useState } from "react";

// Router components support navigation and access to passed headcount data.
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

// Icons identify navigation links and customization sections.
import {
  Building2,
  UserCircle,
  ClipboardList,
  CalendarDays,
  Utensils,
  Users,
  MessageSquare,
  LogOut,
} from "lucide-react";

// Import the existing authentication hook for logout.
import { useAuth } from "../../context/AuthContext";

// Import shared dashboard styles and customization page styles.
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import "../../styles/layouts/corporate-customization.css";

// Define the five weekdays used for the custom meal selections.
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

// Keep sidebar links consistent across all corporate pages.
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

export default function CorporateCustomizationPage() {
  // Read the headcount passed from the Corporate Buy Plans page, if available.
  const location = useLocation();
  const initialHeadcount = location.state?.headcount || 3;

  // Store headcount and duration as editable form values.
  const [headcount, setHeadcount] = useState(String(initialHeadcount));
  const [duration, setDuration] = useState("Weekly");

  // Store one free-text meal selection for each weekday.
  const [meals, setMeals] = useState({
    Monday: "",
    Tuesday: "",
    Wednesday: "",
    Thursday: "",
    Friday: "",
  });

  // Store validation and submission feedback for the user.
  const [message, setMessage] = useState("");

  // Access the existing logout function and navigation helper.
  const navigate = useNavigate();
  const { logout } = useAuth();

  // Check that headcount is a whole number of at least three.
  const validHeadcount =
    headcount.trim() !== "" &&
    Number.isInteger(Number(headcount)) &&
    Number(headcount) >= 3;

  // Update the selected meal for the relevant weekday.
  const handleMealChange = (day, value) => {
    setMeals((previous) => ({
      ...previous,
      [day]: value,
    }));

    // Clear the previous feedback when a meal selection changes.
    setMessage("");
  };

  // Validate the form and show a local review message.
  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validHeadcount) {
      setMessage("Please enter a headcount of at least 3 people.");
      return;
    }

    // Require a meal selection for all five weekdays.
    const hasEmptyMeal = weekdays.some((day) => !meals[day].trim());

    if (hasEmptyMeal) {
      setMessage("Please enter a meal selection for all five weekdays.");
      return;
    }

    // Pricing and availability remain subject to confirmation.
    setMessage(
      "Your custom meal selections have been prepared. Pricing and availability require confirmation."
    );
  };

  // End the current login session and return to the login page.
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="customer-dashboard corporate-dashboard">
      {/* Sidebar contains the company logo and corporate navigation. */}
      <aside className="customer-sidebar">
        {/* Logo links back to the corporate dashboard. */}
        <Link to="/corporate" className="customer-brand">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO" />
        </Link>

        {/* NavLink highlights the currently selected corporate page. */}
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

      {/* Main content contains the custom subscription form. */}
      <main className="customer-dashboard-content">
        {/* Page heading introduces the customization section. */}
        <header className="corporate-customization-header">
          <span>CORPORATE ACCOUNT</span>
          <h1>Corporate Customization</h1>
          <p>Build a custom meal subscription for your company.</p>
        </header>

        {/* Submit all custom subscription details through one form. */}
        <form
          className="corporate-customization-form"
          onSubmit={handleSubmit}
        >
          {/* Company subscription details section. */}
          <section className="corporate-customization-panel">
            <div className="corporate-customization-section-title">
              <Users size={22} />
              <h2>Company Subscription Details</h2>
            </div>

            <div className="corporate-customization-fields">
              {/* Headcount input retains the minimum of three people. */}
              <label htmlFor="corporate-custom-headcount">
                Company Headcount
                <input
                  id="corporate-custom-headcount"
                  type="number"
                  min="3"
                  step="1"
                  value={headcount}
                  onChange={(event) => {
                    setHeadcount(event.target.value);
                    setMessage("");
                  }}
                />
                <small>Minimum requirement: 3 people.</small>
              </label>

              {/* Select the custom subscription duration. */}
              <label htmlFor="corporate-custom-duration">
                Subscription Duration
                <select
                  id="corporate-custom-duration"
                  value={duration}
                  onChange={(event) => {
                    setDuration(event.target.value);
                    setMessage("");
                  }}
                >
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </label>
            </div>
          </section>

          {/* Weekday meal selection section. */}
          <section className="corporate-customization-panel">
            <div className="corporate-customization-section-title">
              <Utensils size={22} />
              <h2>Select Your Meals</h2>
            </div>

            <p className="corporate-customization-description">
              Enter the meal selection for each weekday. Final meal options
              and selection arrangements will be confirmed separately.
            </p>

            {/* Render one free-text input for each weekday. */}
            <div className="corporate-meal-fields">
              {weekdays.map((day) => (
                <label key={day} htmlFor={`corporate-meal-${day}`}>
                  <span>{day}</span>
                  <input
                    id={`corporate-meal-${day}`}
                    type="text"
                    placeholder={`Enter ${day} meal selection`}
                    value={meals[day]}
                    onChange={(event) =>
                      handleMealChange(day, event.target.value)
                    }
                  />
                </label>
              ))}
            </div>
          </section>

          {/* Price summary uses placeholders until official rates are provided. */}
          <section className="corporate-customization-panel">
            <div className="corporate-customization-section-title">
              <ClipboardList size={22} />
              <h2>Corporate Price Summary</h2>
            </div>

            <div className="corporate-customization-price-row">
              <span>Subscription Type</span>
              <strong>Custom Subscription</strong>
            </div>

            <div className="corporate-customization-price-row">
              <span>Duration</span>
              <strong>{duration}</strong>
            </div>

            <div className="corporate-customization-price-row">
              <span>Headcount</span>
              <strong>{validHeadcount ? headcount : "Not valid"}</strong>
            </div>

            <div className="corporate-customization-price-row">
              <span>Per-person Price</span>
              <strong>To be confirmed</strong>
            </div>

            <div className="corporate-customization-price-row">
              <span>Corporate Discount</span>
              <strong>To be confirmed</strong>
            </div>

            <div className="corporate-customization-total">
              <span>Estimated Final Price</span>
              <strong>To be confirmed</strong>
            </div>
          </section>

          {/* Display validation feedback or the local review confirmation. */}
          {message && (
            <p className="corporate-customization-message" role="status">
              {message}
            </p>
          )}

          {/* Review action currently validates the form without backend submission. */}
          <button
            type="submit"
            className="corporate-customization-submit"
          >
            Review Custom Subscription
          </button>
        </form>
      </main>
    </div>
  );
}
