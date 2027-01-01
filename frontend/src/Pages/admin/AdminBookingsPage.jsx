import { useInitialLoad } from "../../hooks/useInitialLoad";
import { useMemo, useState } from "react";
import { Search, ClipboardList } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-bookings.css";

function AdminBookingsPage() {
  const [bookingRecords, setBookingRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadBookings(background = false) {
    try {
      if (background !== true) setLoading(true);
      const result = await apiRequest("/orders");
      setBookingRecords(result.data || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadBookings, true);

  const filteredBookings = useMemo(() => {
    return bookingRecords.filter((booking) => {
      const customerName =
        typeof booking.customer === "object" && booking.customer
          ? booking.customer.name
          : booking.customer || "";

      const itemsSummary = (booking.items || []).map((item) => item.name).join(" ");

      const searchable = [booking._id, booking.reference, customerName, itemsSummary]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchable.includes(search.toLowerCase());

      const matchesStatus = statusFilter === "All" || booking.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bookingRecords, search, statusFilter]);

  async function handleStatusChange(bookingId, newStatus) {
    try {
      await apiRequest(`/orders/${bookingId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
      await loadBookings();
    } catch (err) {
      setError(err.message || "Unable to update order status.");
    }
  }

  return (
    <div className="admin-bookings-page">
      <div className="admin-bookings-header">
        <div>
          <h1>Booking Management</h1>
          <p>View and review customer order records.</p>
        </div>

        <div className="admin-bookings-count">
          <span>Total Orders</span>
          <strong>{bookingRecords.length}</strong>
        </div>
      </div>

      <section className="admin-bookings-panel">
        <div className="admin-bookings-toolbar">
          <div className="admin-bookings-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search order, customer or reference..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="All">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="preparing">Preparing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {error && <p className="admin-bookings-error">{error}</p>}

        <div className="admin-bookings-table-wrap">
          <table className="admin-bookings-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Order Status</th>
                <th>Payment Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">
                    <div className="admin-bookings-empty">
                      <p>Loading orders...</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => {
                  const customerName =
                    typeof booking.customer === "object" && booking.customer
                      ? booking.customer.name
                      : booking.customer || "—";
                  const customerEmail =
                    typeof booking.customer === "object" && booking.customer
                      ? booking.customer.email
                      : "";

                  return (
                    <tr id={"record-" + booking._id} key={booking._id}>
                      <td>{booking.reference || booking._id.slice(-8)}</td>
                      <td>
                        <strong>{booking.contact?.name || customerName}</strong>
                        <br />
                        {booking.contact?.phone || booking.customer?.phone}
                        {customerEmail && (
                          <>
                            <br />
                            <small>{booking.contact?.email || customerEmail}</small>
                          </>
                        )}
                      </td>
                      <td>
                        {(booking.items || [])
                          .map(
                            (item) =>
                              `${item.name}${item.quantity > 1 ? ` ×${item.quantity}` : ""}`,
                          )
                          .join(", ") || "—"}
                      </td>
                      <td>{booking.totalAmount ?? "—"}</td>
                      <td>
                        <select
                          className="booking-status"
                          value={booking.status || "pending"}
                          onChange={(event) => handleStatusChange(booking._id, event.target.value)}
                          aria-label={`Status for order ${booking.reference}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="preparing">Preparing</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td>
                        <span
                          className={`booking-payment-status ${booking.paymentStatus || "unpaid"}`}
                        >
                          {booking.paymentStatus || "unpaid"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}

              {!loading && filteredBookings.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div className="admin-bookings-empty">
                      <ClipboardList size={34} />
                      <h3>No order records found</h3>
                      <p>
                        {bookingRecords.length === 0
                          ? "Order records will appear here when customers place orders."
                          : "No orders match your search or filter."}
                      </p>
                    </div>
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

export default AdminBookingsPage;
