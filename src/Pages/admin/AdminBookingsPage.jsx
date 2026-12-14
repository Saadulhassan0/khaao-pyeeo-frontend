
import { useEffect, useMemo, useState } from "react";
import { Search, ClipboardList } from "lucide-react";
import {
  getRecords,
  updateRecord,
  DATA_UPDATED_EVENT,
} from "../../services/dataService";
import "../../styles/layouts/admin-bookings.css";

function AdminBookingsPage() {
  // Load booking records from the shared data service.
  const [bookingRecords, setBookingRecords] = useState(() =>
    getRecords("bookings")
  );

  // Store the search and status filter values.
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Refresh bookings whenever another page saves new records.
  useEffect(() => {
    function refreshBookings() {
      setBookingRecords(getRecords("bookings"));
    }

    window.addEventListener(DATA_UPDATED_EVENT, refreshBookings);
    window.addEventListener("storage", refreshBookings);

    return () => {
      window.removeEventListener(DATA_UPDATED_EVENT, refreshBookings);
      window.removeEventListener("storage", refreshBookings);
    };
  }, []);

  // Filter bookings using the search text and selected status.
  const filteredBookings = useMemo(() => {
    return bookingRecords.filter((booking) => {
      const matchesSearch = [
        booking.id,
        booking.customer,
        booking.customerType,
        booking.subscriptionType,
        booking.planName,
        booking.customSummary,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || booking.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bookingRecords, search, statusFilter]);

  // Save booking status changes to the shared data collection.
  function handleStatusChange(bookingId, newStatus) {
    const saved = updateRecord("bookings", bookingId, {
      status: newStatus,
    });

    if (saved) {
      setBookingRecords(getRecords("bookings"));
    }
  }

  return (
    <div className="admin-bookings-page">
      {/* Display the booking management heading and record count. */}
      <div className="admin-bookings-header">
        <div>
          <h1>Booking Management</h1>
          <p>View and review customer booking records.</p>
        </div>

        <div className="admin-bookings-count">
          <span>Total Bookings</span>
          <strong>{bookingRecords.length}</strong>
        </div>
      </div>

      <section className="admin-bookings-panel">
        {/* Provide search and booking status filters. */}
        <div className="admin-bookings-toolbar">
          <div className="admin-bookings-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search booking or customer..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Display booking records and their management controls. */}
        <div className="admin-bookings-table-wrap">
          <table className="admin-bookings-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Customer Type</th>
                <th>Subscription Type</th>
                <th>Plan / Custom Selection</th>
                <th>Duration</th>
                <th>Price</th>
                <th>Booking Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredBookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.id}</td>
                  <td>{booking.customer}</td>
                  <td>{booking.customerType || "Individual"}</td>
                  <td>{booking.subscriptionType}</td>
                  <td>
                    {booking.subscriptionType === "Custom"
                      ? booking.customSummary || "Not provided"
                      : booking.planName || "Not provided"}
                  </td>
                  <td>{booking.duration || "Not provided"}</td>
                  <td>{booking.price ?? "Not provided"}</td>
                  <td>
                    {/* Allow the admin to update the booking status. */}
                    <select
                      className="booking-status"
                      value={booking.status || "Pending"}
                      onChange={(event) =>
                        handleStatusChange(booking.id, event.target.value)
                      }
                      aria-label={`Status for booking ${booking.id}`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}

              {/* Show an empty state when no matching records exist. */}
              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan="8">
                    <div className="admin-bookings-empty">
                      <ClipboardList size={34} />
                      <h3>No booking records found</h3>
                      <p>
                        Booking records will appear here when customers
                        submit their delivery details.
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
