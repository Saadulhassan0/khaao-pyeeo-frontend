
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  ShoppingBag,
  UserRound,
  LogOut,
  CalendarDays,
  MessageSquare,
} from "lucide-react";

// Shared navigation links for every customer page.
const navigationItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/customer", end: true },
  { label: "My Profile", icon: UserRound, path: "/customer/profile" },
  { label: "My Subscription", icon: ClipboardList, path: "/customer/subscription" },
  { label: "Meal Schedule", icon: CalendarDays, path: "/customer/schedule" },
  { label: "Buy More Plans", icon: ShoppingBag, path: "/customer/buy-plans" },
  { label: "My Cart", icon: ShoppingBag, path: "/cart" },
  { label: "Complaints", icon: MessageSquare, path: "/customer/complaints" },
];

// Reusable sidebar shared across all customer sections.
export default function CustomerSidebar() {
  const navigate = useNavigate();

  // Return the customer to the login page.
  function handleLogout() {
    navigate("/login");
  }

  return (
    <aside className="customer-sidebar">
      {/* Brand logo links back to the website home page. */}
      <Link to="/" className="customer-brand">
        <img
          src="/images/khaao-pyeeo-logo.jpeg"
          alt="KHAAO PYEEO"
        />
      </Link>

      {/* Display the same navigation on every customer page. */}
      <nav className="customer-navigation">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              to={item.path}
              key={item.path}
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

      {/* Logout returns the customer to the login page. */}
      <button
        type="button"
        className="customer-nav-link customer-logout"
        onClick={handleLogout}
      >
        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </aside>
  );
}
