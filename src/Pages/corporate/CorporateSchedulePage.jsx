
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Building2,
  UserCircle,
  ClipboardList,
  CalendarDays,
  Utensils,
  Users,
  MessageSquare,
  Clock3,
  Truck,
  LogOut,
  CheckCircle2, // Show that the menu has been selected.
} from "lucide-react";

// Display saved food images beside the selected weekday meals.
import CorporateMealDisplay from "./CorporateMealDisplay";

// Import the existing authentication hook.
import { useAuth } from "../../context/AuthContext";

// Import shared menu storage and update events.
import {
  getSelectedMenu,
  MENUS_UPDATED_EVENT,
  MENU_SELECTION_UPDATED_EVENT,
} from "../../utils/menuStore";

// Import existing dashboard and schedule styles.
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import "../../styles/layouts/corporate-schedule.css";

// Define the five delivery weekdays.
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

// Keep the existing Corporate sidebar navigation.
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

export default function CorporateSchedulePage() {
  // Load the menu selected by the Corporate profile.
  const [selectedMenu, setSelectedMenu] = useState(() =>
    getSelectedMenu("corporate")
  );

  const navigate = useNavigate();
  const { logout } = useAuth();

  // Refresh the schedule when Admin updates menus or Corporate changes selection.
  useEffect(() => {
    function refreshSchedule() {
      setSelectedMenu(getSelectedMenu("corporate"));
    }

    window.addEventListener(MENUS_UPDATED_EVENT, refreshSchedule);
    window.addEventListener(MENU_SELECTION_UPDATED_EVENT, refreshSchedule);
    window.addEventListener("storage", refreshSchedule);

    return () => {
      window.removeEventListener(MENUS_UPDATED_EVENT, refreshSchedule);
      window.removeEventListener(MENU_SELECTION_UPDATED_EVENT, refreshSchedule);
      window.removeEventListener("storage", refreshSchedule);
    };
  }, []);

  // Find the selected meal assigned to a weekday.
  function getMealForDay(day) {
    return (
      selectedMenu?.meals?.find((item) => item.day === day)?.meal ||
      "Meal not assigned"
    );
  }

  // End the current login session and return to Login.
  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="customer-dashboard corporate-dashboard">
      <aside className="customer-sidebar">
        <Link to="/corporate" className="customer-brand">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO" />
        </Link>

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

        <button
          type="button"
          className="customer-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="customer-dashboard-content">
        <header className="corporate-schedule-header">
          <div>
            <span className="corporate-schedule-eyebrow">
              CORPORATE ACCOUNT
            </span>
            <h1>Corporate Schedule</h1>
            <p>View your company's selected weekday meals.</p>
          </div>
          <CalendarDays size={34} />
        </header>

        <section className="corporate-schedule-summary">
          <div className="corporate-schedule-summary-icon">
            <Utensils size={24} />
          </div>
          <div>
            <h2>{selectedMenu ? selectedMenu.name : "Weekly Meal Schedule"}</h2>
            <p>
              {selectedMenu
                ? `${selectedMenu.duration} menu · Monday to Friday`
                : "Monday to Friday · 5 meals per week"}
            </p>
          </div>
        </section>

        <section className="corporate-schedule-card">
          <div className="corporate-schedule-card-heading">
            <h2>Meal Delivery Days</h2>
            <span>
              {selectedMenu ? "Selected Menu" : "Menu not selected"}
            </span>
          </div>

          <div className="corporate-weekdays">
            {weekdays.map((day) => (
              <div className="corporate-weekday" key={day}>
                <CalendarDays size={19} />
                <span>{day}</span>
              </div>
            ))}
          </div>

          {selectedMenu ? (
            <div className="corporate-selected-meals">
              {weekdays.map((day) => (
                <div className="corporate-selected-meal" key={day}>
                  <div>
                    <strong>{day}</strong>
                    {/* Display the meal name and its matching saved food image. */}
{/* Pass the weekday and meal name so the component can display the saved food photo. */}
<CorporateMealDisplay
  day={day}
  meal={getMealForDay(day)}
/>
                  </div>
                  {/* Show the saved menu selection instead of a hardcoded Pending status. */}
<span>
  <CheckCircle2 size={14} />
  Selected
</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="corporate-schedule-empty">
              <div className="corporate-schedule-empty-icon">
                <Clock3 size={30} />
              </div>
              <h3>No Menu Selected</h3>
              <p>
                Select an available Admin-created menu from Buy Plans to
                display your company's weekday meals here.
              </p>
              <Link to="/corporate/buy-plans">Browse Available Menus</Link>
            </div>
          )}
        </section>

        <section className="corporate-schedule-note">
          <Truck size={22} />
          <div>
            <h3>Delivery Information</h3>
            <p>
              Menu selection does not confirm delivery dates or delivery
              status. Those details will appear when the schedule is confirmed.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
