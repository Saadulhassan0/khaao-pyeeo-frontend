import { useInitialLoad } from "../../hooks/useInitialLoad";
import { useState } from "react";
import {
  Users,
  Building2,
  ClipboardList,
  CalendarClock,
  CreditCard,
  Truck,
  MessageSquareWarning,
  Wallet,
} from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-overview.css";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadStats(background = false) {
    try {
      if (background !== true) setLoading(true);
      const result = await apiRequest("/admin/dashboard/stats");
      setStats(result.data || null);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadStats, true);

  const overviewStats = stats
    ? [
        { title: "Individual Customers", value: stats.customers?.individual ?? 0, icon: Users },
        { title: "Corporate Accounts", value: stats.customers?.corporate ?? 0, icon: Building2 },
        {
          title: "Active Subscriptions",
          value: stats.subscriptions?.byStatus?.active ?? 0,
          icon: ClipboardList,
        },
        {
          title: "Pending Requests",
          value: stats.requests?.byStatus?.pending ?? 0,
          icon: CalendarClock,
        },
        {
          title: "Pending Payments",
          value: stats.payments?.byStatus?.Pending ?? 0,
          icon: CreditCard,
        },
        {
          title: "Today's Deliveries",
          value: stats.deliveries?.today?.byStatus?.scheduled ?? 0,
          icon: Truck,
        },
        {
          title: "Open Complaints",
          value: stats.complaints?.byStatus?.open ?? 0,
          icon: MessageSquareWarning,
        },
      ]
    : [];

  const revenue = stats?.payments?.verifiedAmount ?? 0;

  return (
    <main className="admin-overview">
      <header className="admin-overview-header">
        <div>
          <p className="admin-overview-label">ADMIN PANEL</p>
          <h1>Dashboard Overview</h1>
          <p>Monitor customers, subscriptions, bookings and daily operations.</p>
        </div>
      </header>

      {error && <p className="admin-overview-error">{error}</p>}

      <section className="admin-overview-section">
        <h2>Platform Summary</h2>
        {loading ? (
          <p>Loading dashboard...</p>
        ) : (
          <div className="admin-overview-grid">
            {overviewStats.map((item) => {
              const Icon = item.icon;
              return (
                <article className="admin-overview-card" key={item.title}>
                  <div className="admin-overview-card-top">
                    <span>{item.title}</span>
                    <div className="admin-overview-icon">
                      <Icon size={21} />
                    </div>
                  </div>
                  <h3>{item.value}</h3>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="admin-revenue-card">
        <div className="admin-revenue-icon">
          <Wallet size={24} />
        </div>
        <div>
          <h2>Revenue Summary</h2>
          <p className="admin-revenue-value">
            {loading ? "Loading..." : revenue ? `${revenue} PKR` : "0 PKR"}
          </p>
          <p>Verified payment total from the payments collection.</p>
        </div>
      </section>
    </main>
  );
}
