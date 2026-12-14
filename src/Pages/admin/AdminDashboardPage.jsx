
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Utensils,
  Truck,
  CreditCard,
  ChartNoAxesColumn,
  Settings,
  LogOut,
} from "lucide-react";
import "../../styles/layouts/admin.css";

// Summary figures shown on the Admin Dashboard.
const dashboardStats = [
  { title: "Total Requests", value: "36" },
  { title: "Active Customers", value: "28" },
  { title: "Deliveries", value: "24" },
];

// Recent customer requests from the workflow reference.
const recentRequests = [
  { id: "#1024", plan: "Weekly Plan (Office)", status: "New" },
  { id: "#1023", plan: "Customized Plan", status: "Pending" },
  { id: "#1022", plan: "Monthly Plan", status: "Quotation Sent" },
];

// Admin sidebar navigation.
const adminNavigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Requests / Bookings", icon: ClipboardList },
  { label: "Customers", icon: Users },
  { label: "Plans", icon: ClipboardList },
  { label: "Menu", icon: Utensils },
  { label: "Delivery", icon: Truck },
  { label: "Payments", icon: CreditCard },
  { label: "Reports", icon: ChartNoAxesColumn },
  { label: "Settings", icon: Settings },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();

  // Return the admin to the login page.
  function handleLogout() {
    navigate("/login");
  }

  return (
    <main className="admin-dashboard">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand">
          <img
            src="/images/khaao-pyeeo-logo.jpeg"
            alt="KHAAO PYEEO"
          />
        </Link>

        <nav className="admin-navigation">
          {adminNavigation.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                className={
                  index === 0
                    ? "admin-nav-item active"
                    : "admin-nav-item"
                }
                key={item.label}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </div>
            );
          })}
        </nav>

        <button
          type="button"
          className="admin-nav-item admin-logout"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </aside>

      <section className="admin-main-content">
        <header className="admin-page-heading">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage orders, customers and plans.</p>
          </div>
          <ChartNoAxesColumn className="admin-heading-icon" size={35} />
        </header>

        <section className="admin-stat-grid">
          {dashboardStats.map((stat) => (
            <article className="admin-stat-card" key={stat.title}>
              <p>{stat.title}</p>
              <h2>{stat.value}</h2>
            </article>
          ))}
        </section>

        <section className="admin-requests-section">
          <h2>Recent Requests</h2>

          <div className="admin-table-wrap">
            <table className="admin-requests-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Plan</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentRequests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.id}</td>
                    <td>{request.plan}</td>
                    <td>
                      <span
                        className={`admin-request-status ${request.status
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >
                        {request.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}
