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

import "../../styles/layouts/admin-overview.css";

const overviewStats = [
  {
    title: "Individual Customers",
    value: "Not available",
    icon: Users,
  },
  {
    title: "Corporate Accounts",
    value: "Not available",
    icon: Building2,
  },
  {
    title: "Active Subscriptions",
    value: "Not available",
    icon: ClipboardList,
  },
  {
    title: "Pending Bookings",
    value: "Not available",
    icon: CalendarClock,
  },
  {
    title: "Pending Payments",
    value: "Not available",
    icon: CreditCard,
  },
  {
    title: "Today's Deliveries",
    value: "Not available",
    icon: Truck,
  },
  {
    title: "Open Complaints",
    value: "Not available",
    icon: MessageSquareWarning,
  },
];

export default function AdminOverviewPage() {
  return (
    <main className="admin-overview">
      <header className="admin-overview-header">
        <div>
          <p className="admin-overview-label">ADMIN PANEL</p>
          <h1>Dashboard Overview</h1>
          <p>
            Monitor customers, subscriptions, bookings and daily operations.
          </p>
        </div>
      </header>

      <section className="admin-overview-section">
        <h2>Platform Summary</h2>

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
                <p>Data not connected</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="admin-revenue-card">
        <div className="admin-revenue-icon">
          <Wallet size={24} />
        </div>

        <div>
          <h2>Revenue Summary</h2>
          <p className="admin-revenue-value">Not available</p>
          <p>
            Revenue information will appear here when payment data is
            connected.
          </p>
        </div>
      </section>
    </main>
  );
}