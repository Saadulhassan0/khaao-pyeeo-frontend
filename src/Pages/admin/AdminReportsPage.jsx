
import { useEffect, useMemo, useState } from "react";
import {
  Users, CreditCard, CalendarCheck, Package,
  Truck, Search, FileText, RefreshCw,
} from "lucide-react";
import {
  getRecords,
  DATA_UPDATED_EVENT,
} from "../../services/dataService";
import "../../styles/layouts/admin-reports.css";

// Define the report tabs and their display headings.
const sections = [
  { id: "customers", label: "Customers", icon: Users },
  { id: "subscriptions", label: "Subscriptions", icon: CreditCard },
  { id: "bookings", label: "Bookings", icon: CalendarCheck },
  { id: "payments", label: "Payments", icon: Package },
  { id: "deliveries", label: "Deliveries", icon: Truck },
];

// Read shared records and derive customer rows from actual bookings.
function loadReports() {
  const bookings = getRecords("bookings");
  const subscriptions = getRecords("subscriptions");
  const payments = getRecords("payments");
  const deliveries = getRecords("deliveries");

  const customers = [
    ...new Map(bookings.map((booking) => {
      const email = String(booking.customerEmail || booking.email || "").toLowerCase();
      const key = email || booking.customer || booking.id;
      return [key, {
        id: booking.id,
        name: booking.customer || booking.customerName || "Not provided",
        email: email || "Not provided",
        type: booking.customerType || "Not specified",
      }];
    })).values(),
  ];

  return {
    customers,
    subscriptions: subscriptions.map((item) => ({
      id: item.id,
      customer: item.customer || item.customerName || "Not provided",
      type: item.customerType || "Not specified",
      plan: item.planName || item.plan || "Not specified",
      duration: item.duration || "Not specified",
      status: item.status || "Not specified",
    })),
    bookings: bookings.map((item) => ({
      id: item.id,
      customer: item.customer || item.customerName || "Not provided",
      type: item.customerType || "Not specified",
      reference: item.reference || item.bookingReference || "Not provided",
      duration: item.duration || "Not specified",
      amount: item.totalAmount ?? item.amount ?? item.price ?? "Not provided",
      status: item.status || "Not specified",
    })),
    payments: payments.map((item) => ({
      id: item.id,
      customer: item.customer || item.customerName || "Not provided",
      reference: item.bookingReference || item.reference || "Not provided",
      amount: item.amount ?? item.totalAmount ?? "Not provided",
      method: item.paymentMethod || item.method || "Not specified",
      status: item.status || item.verificationStatus || "Not specified",
    })),
    deliveries: deliveries.map((item) => ({
      id: item.id,
      customer: item.customer || "Not provided",
      date: item.date || "Not provided",
      meal: item.meal || "Not provided",
      status: item.status || "Not specified",
    })),
  };
}

// Keep column definitions aligned with the mapped report fields.
const columns = {
  customers: ["Customer", "Email", "Customer Type"],
  subscriptions: ["Customer", "Type", "Plan", "Duration", "Status"],
  bookings: ["Customer", "Type", "Reference", "Duration", "Amount", "Status"],
  payments: ["Customer", "Booking Reference", "Amount", "Method", "Status"],
  deliveries: ["Customer", "Delivery Date", "Meal", "Status"],
};

const fieldNames = {
  customers: ["name", "email", "type"],
  subscriptions: ["customer", "type", "plan", "duration", "status"],
  bookings: ["customer", "type", "reference", "duration", "amount", "status"],
  payments: ["customer", "reference", "amount", "method", "status"],
  deliveries: ["customer", "date", "meal", "status"],
};

export default function AdminReportsPage() {
  const [reports, setReports] = useState(loadReports);
  const [activeReport, setActiveReport] = useState("customers");
  const [search, setSearch] = useState("");

  // Reload reports when bookings, payments, subscriptions or deliveries change.
  useEffect(() => {
    const refresh = () => setReports(loadReports());
    window.addEventListener(DATA_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(DATA_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  // Filter only the selected report, leaving the saved records unchanged.
  const records = reports[activeReport] || [];
  const filtered = useMemo(() => records.filter((record) =>
    Object.values(record).join(" ").toLowerCase().includes(search.toLowerCase())
  ), [records, search]);

  const activeSection = sections.find((item) => item.id === activeReport);
  const activeFields = fieldNames[activeReport];

  // Refresh button lets Admin manually reload all report collections.
  function refreshReports() {
    setReports(loadReports());
    setSearch("");
  }

  return (
    <div className="admin-reports-page">
      <div className="admin-reports-heading">
        <div>
          <h1>Reports</h1>
          <p>View summaries of saved platform records.</p>
        </div>
        <div className="reports-heading-icon"><FileText size={23} /></div>
      </div>

      {/* Show live record totals for each report category. */}
      <div className="reports-overview-grid">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <button
              key={section.id}
              className={`report-overview-card ${activeReport === section.id ? "selected" : ""}`}
              onClick={() => { setActiveReport(section.id); setSearch(""); }}
            >
              <span className="report-card-icon"><Icon size={21} /></span>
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
            <button type="button" title="Refresh reports" onClick={refreshReports}>
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {/* Keep the original report tabs so the existing page styling remains useful. */}
        <div className="reports-tabs">
          {sections.map((section) => (
            <button
              key={section.id}
              className={activeReport === section.id ? "active" : ""}
              onClick={() => { setActiveReport(section.id); setSearch(""); }}
            >
              {section.label}
            </button>
          ))}
        </div>

        <div className="reports-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>{columns[activeReport].map((heading) => <th key={heading}>{heading}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.length ? filtered.map((record, index) => (
                <tr key={record.id || index}>
                  {activeFields.map((field) => (
                    <td key={field}>{String(record[field] ?? "")}</td>
                  ))}
                </tr>
              )) : (
                <tr>
                  <td colSpan={columns[activeReport].length} className="reports-empty">
                    {search ? "No matching records found." : "No saved records available yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
