import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import {
  LayoutDashboard,
  ClipboardList,
  ShoppingBag,
  UserRound,
  LogOut,
  CalendarDays,
  MessageSquare,
  SlidersHorizontal,
} from "lucide-react";

const navigationItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/customer", end: true },
  { label: "My Profile", icon: UserRound, path: "/customer/profile" },
  { label: "My Subscription", icon: ClipboardList, path: "/customer/subscription" },
  { label: "Meal Schedule", icon: CalendarDays, path: "/customer/schedule" },
  { label: "Buy More Plans", icon: ShoppingBag, path: "/customer/buy-plans" },
  { label: "Customization", icon: SlidersHorizontal, path: "/customer/customization" },
  { label: "My Cart", icon: ShoppingBag, path: "/cart" },
  { label: "Complaints", icon: MessageSquare, path: "/customer/complaints" },
];

export default function CustomerSidebar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="customer-sidebar">
      <Link to="/" className="customer-brand">
        <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO" />
      </Link>

      <nav className="customer-navigation">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              to={item.path}
              key={item.path}
              end={item.end}
              className={({ isActive }) => `customer-nav-link ${isActive ? "active" : ""}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <button type="button" className="customer-nav-link customer-logout" onClick={handleLogout}>
        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </aside>
  );
}
