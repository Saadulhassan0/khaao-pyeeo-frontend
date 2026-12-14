
// Router components handle navigation and display nested admin pages.
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";

// Icons identify each section in the admin sidebar.
import {
  LayoutDashboard,
  Users,
  Building2,
  Tags,
  Utensils,
  ClipboardList,
  CalendarDays,
  CreditCard,
  Truck,
  Percent,
  MessageSquare,
  ChartNoAxesColumn,
  Settings,
  LogOut,
  SlidersHorizontal,
} from "lucide-react";

// Import the existing authentication hook for logout.
import { useAuth } from "../../context/AuthContext";

// Import the shared admin layout styles.
import "../../styles/layouts/admin-layout.css";

// Define all admin pages and their corresponding routes.
const adminNavigation = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard, end: true },
  { label: "Customers", path: "/admin/customers", icon: Users },
  { label: "Corporate Accounts", path: "/admin/corporates", icon: Building2 },
  { label: "Food Categories", path: "/admin/categories", icon: Tags },
  { label: "Food Items", path: "/admin/food-items", icon: Utensils },
  { label: "Predefined Plans", path: "/admin/plans", icon: ClipboardList },
  { label: "Customization", path: "/admin/customization", icon: SlidersHorizontal },
  { label: "Weekly & Monthly Menus", path: "/admin/menus", icon: CalendarDays },
  { label: "Bookings", path: "/admin/bookings", icon: ClipboardList },
  { label: "Subscriptions", path: "/admin/subscriptions", icon: CalendarDays },
  { label: "Payments", path: "/admin/payments", icon: CreditCard },
  { label: "Deliveries", path: "/admin/deliveries", icon: Truck },
  { label: "Corporate Discounts", path: "/admin/discounts", icon: Percent },
  { label: "Complaints", path: "/admin/complaints", icon: MessageSquare },
  { label: "Reports", path: "/admin/reports", icon: ChartNoAxesColumn },
  { label: "Website Settings", path: "/admin/settings", icon: Settings },
];

export default function AdminLayout() {
  // Access the existing logout function and navigation helper.
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Clear the current login session and return to the login page.
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="admin-dashboard admin-layout">
      {/* Sidebar contains the brand and all admin navigation links. */}
      <aside className="admin-sidebar">
        {/* Logo links to the public homepage. */}
        <Link to="/" className="admin-brand">
          <img
            src="/images/khaao-pyeeo-logo.jpeg"
            alt="KHAAO PYEEO"
          />
        </Link>

        {/* NavLink highlights the currently active admin section. */}
        <nav className="admin-navigation">
          {adminNavigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `admin-nav-item ${isActive ? "active" : ""}`
                }
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout uses the shared authentication context. */}
        <button
          type="button"
          className="admin-nav-item admin-logout"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </aside>

      {/* Outlet renders the admin page selected by the current route. */}
      <section className="admin-layout-content">
        <Outlet />
      </section>
    </div>
  );
}
