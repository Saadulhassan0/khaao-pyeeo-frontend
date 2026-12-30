import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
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

const navigationItems = [
  { label: "Dashboard", icon: Building2, path: "/corporate", end: true },
  { label: "Company Profile", icon: UserCircle, path: "/corporate/profile" },
  {
    label: "Corporate Subscription",
    icon: ClipboardList,
    path: "/corporate/subscription",
  },
  {
    label: "My Subscriptions",
    icon: ClipboardList,
    path: "/corporate/subscriptions",
  },
  {
    label: "Corporate Schedule",
    icon: CalendarDays,
    path: "/corporate/schedule",
  },
  { label: "Buy Plans", icon: Utensils, path: "/corporate/buy-plans" },
  { label: "Customization", icon: Users, path: "/corporate/customize" },
  { label: "Complaints", icon: MessageSquare, path: "/corporate/complaints" },
];

export default function CorporateSidebar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="customer-sidebar">
      <Link to="/corporate" className="customer-brand">
        <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO" />
      </Link>

      <nav className="customer-navigation">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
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
