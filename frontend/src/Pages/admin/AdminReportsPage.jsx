import { useInitialLoad } from "../../hooks/useInitialLoad";
import { useMemo, useState } from "react";
import {
  Users,
  CreditCard,
  CalendarCheck,
  Package,
  Truck,
  Search,
  FileText,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-reports.css";

const sections = [
  { id: "customers", label: "Customers", icon: Users },
  { id: "subscriptions", label: "Subscriptions", icon: CreditCard },
  { id: "bookings", label: "Bookings", icon: CalendarCheck },
  { id: "payments", label: "Payments", icon: Package },
  { id: "deliveries", label: "Deliveries", icon: Truck },
];

const columns = {
  customers: ["Customer", "Email", "Customer Type"],
  subscriptions: ["Customer", "Type", "Plan", "Duration", "Status"],
  bookings: ["Customer", "Reference", "Duration", "Amount", "Status"],
  payments: ["Customer", "Booking Reference", "Amount", "Method", "Status"],
  deliveries: ["Customer", "Delivery Date", "Meal", "Status"],
};

const fieldNames = {
  customers: ["name", "email", "type"],
  subscriptions: ["customer", "type", "plan", "duration", "status"],
  bookings: ["customer", "reference", "duration", "amount", "status"],
  payments: ["customer", "reference", "amount", "method", "status"],
  deliveries: ["customer", "date", "meal", "status"],
};

export default function AdminReportsPage() {
  const [reports, setReports] = useState({
    customers: [],
    subscriptions: [],
    bookings: [],
    payments: [],
    deliveries: [],
  });
  const [activeReport, setActiveReport] = useState("customers");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReports(background = false) {
    try {
      if (background !== true) setLoading(true);
      const [orders, subs, payments, deliveries] = await Promise.all([
        apiRequest("/orders"),
        apiRequest("/subscriptions"),
        apiRequest("/payments"),
        apiRequest("/deliveries"),
      ]);

      const orderList = orders.data || [];
      const subList = subs.data || [];
      const payList = payments.payments || [];
      const delList = deliveries.data || [];

      const customerMap = new Map();
      orderList.forEach((o) => {
        const c = o.customer;
        if (c && typeof c === "object" && c._id) {
          customerMap.set(c._id, {
            name: c.name || "—",
            email: c.email || "—",
            type: c.accountType === "corporate" ? "Corporate" : "Individual",
          });
        }
      });

      setReports({
        customers: [...customerMap.values()],
        subscriptions: subList.map((s) => ({
          customer: typeof s.customer === "object" ? s.customer?.name : "—",
          type: s.customerType || "—",
          plan: s.planName || (s.subscriptionType === "custom" ? "Custom" : "—"),
          duration: s.duration || "—",
          status: s.status || "—",
        })),
        bookings: orderList.map((o) => ({
          customer: typeof o.customer === "object" ? o.customer?.name : "—",
          reference: o.reference || "—",
          duration: o.items?.length ? `${o.items.length} item(s)` : "—",
          amount: o.totalAmount ?? "—",
          status: o.status || "—",
        })),
        payments: payList.map((p) => ({
          customer: typeof p.customer === "object" ? p.customer?.name : "—",
          reference: p.bookingReference || "—",
          amount: p.amount ?? "—",
          method: p.paymentMethod || "—",
          status: p.verificationStatus || "—",
        })),
        deliveries: delList.map((d) => ({
          customer: typeof d.customer === "object" ? d.customer?.name : "—",
          date: d.scheduledDate ? new Date(d.scheduledDate).toLocaleDateString("en-PK") : "—",
          meal: d.mealDescription
            ? d.mealDescription
            : typeof d.foodItem === "object"
              ? d.foodItem?.name
              : "—",
          status: d.status || "—",
        })),
      });
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load reports.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadReports, true);

  const records = useMemo(() => reports[activeReport] || [], [reports, activeReport]);
  const filtered = useMemo(
    () =>
      records.filter((record) =>
        Object.values(record).join(" ").toLowerCase().includes(search.toLowerCase()),
      ),
    [records, search],
  );

  const activeSection = sections.find((item) => item.id === activeReport);
  const activeFields = fieldNames[activeReport];

  return (
    <div className="admin-reports-page">
      <div className="admin-reports-heading">
        <div>
          <h1>Reports</h1>
          <p>View summaries of live platform records.</p>
        </div>
        <div className="reports-heading-icon">
          <FileText size={23} />
        </div>
      </div>

      {error && <p className="reports-error">{error}</p>}

      <div className="reports-overview-grid">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <button
              key={section.id}
              className={`report-overview-card ${activeReport === section.id ? "selected" : ""}`}
              onClick={() => {
                setActiveReport(section.id);
                setSearch("");
              }}
            >
              <span className="report-card-icon">
                <Icon size={21} />
              </span>
              <span className="report-card-label">{section.label}</span>
              <strong>{reports[section.id].length}</strong>
              <small>Records available</small>
            </button>
          );
        })}
      </div>

      <section className="reports-data-card">
        <div className="reports-data-header">
          <div>
            <h2>{activeSection.label} Report</h2>
            <p>{filtered.length} matching records</p>
          </div>
          <div className="reports-search">
            <Search size={18} />
            <input
              placeholder="Search records..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button type="button" title="Refresh reports" onClick={loadReports}>
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {loading ? (
          <p>Loading reports...</p>
        ) : (
          <div className="reports-table-wrapper">
            <table className="reports-table">
              <thead>
                <tr>
                  {columns[activeReport].map((heading) => (
                    <th key={heading}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length ? (
                  filtered.map((record, index) => (
                    <tr key={index}>
                      {activeFields.map((field) => (
                        <td key={field}>{String(record[field] ?? "")}</td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={columns[activeReport].length} className="reports-empty">
                      {search ? "No matching records found." : "No saved records available yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
