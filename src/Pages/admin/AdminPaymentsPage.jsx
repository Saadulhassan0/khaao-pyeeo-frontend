
import { useEffect, useMemo, useState } from "react";
import { Search, CreditCard, CheckCircle, XCircle } from "lucide-react";
import {
  getRecords,
  updateRecord,
  DATA_UPDATED_EVENT,
} from "../../services/dataService";
import "../../styles/layouts/admin-payments.css";

function AdminPaymentsPage() {
  // Load payment records saved by the customer payment form.
  const [payments, setPayments] = useState(() => getRecords("payments"));
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Refresh the payment table when another page updates shared browser data.
  useEffect(() => {
    function refreshPayments() {
      setPayments(getRecords("payments"));
    }

    window.addEventListener(DATA_UPDATED_EVENT, refreshPayments);
    window.addEventListener("storage", refreshPayments);

    return () => {
      window.removeEventListener(DATA_UPDATED_EVENT, refreshPayments);
      window.removeEventListener("storage", refreshPayments);
    };
  }, []);

  // Filter payments by customer, booking, method, and verification status.
  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const searchableText = [
        payment.customer,
        payment.customerEmail,
        payment.bookingReference,
        payment.paymentMethod,
        payment.transactionReference,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "All" ||
        payment.verificationStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [payments, search, statusFilter]);

  // Update payment verification and sync the linked booking and subscription.
  function updatePaymentStatus(payment, verificationStatus) {
    const saved = updateRecord("payments", payment.id, {
      verificationStatus,
    });

    if (!saved) return;

    const bookings = getRecords("bookings");
    const matchingBooking = bookings.find(
      (item) =>
        item.reference === payment.bookingReference ||
        item.bookingReference === payment.bookingReference
    );

    if (matchingBooking) {
      updateRecord("bookings", matchingBooking.id, {
        paymentStatus: verificationStatus,
      });
    }

    // Update all subscriptions linked to this booking reference.
    const subscriptions = getRecords("subscriptions");

    subscriptions
      .filter(
        (item) =>
          item.bookingReference === payment.bookingReference ||
          item.bookingId === payment.bookingReference
      )
      .forEach((item) =>
        updateRecord("subscriptions", item.id, {
          paymentStatus: verificationStatus,
        })
      );

    setPayments(getRecords("payments"));
  }

  return (
    <div className="admin-payments-page">
      {/* Display the payment management heading and record count. */}
      <header className="admin-payments-header">
        <div>
          <h1>Payment Management</h1>
          <p>Review customer payments and manage verification.</p>
        </div>

        <div className="admin-payments-count">
          <span>Total Payments</span>
          <strong>{payments.length}</strong>
        </div>
      </header>

      <section className="admin-payments-panel">
        {/* Provide search and verification status filters. */}
        <div className="admin-payments-toolbar">
          <div className="admin-payments-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search customer, booking or transaction..."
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
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {/* Display payment details and administrator verification actions. */}
        <div className="admin-payments-table-wrap">
          <table className="admin-payments-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Booking Reference</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Transaction Reference</th>
                <th>Payment Proof</th>
                <th>Verification</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment.id}>
                  <td>
                    <strong>{payment.customer || "Customer"}</strong>
                    <br />
                    <small>{payment.customerEmail}</small>
                  </td>
                  <td>{payment.bookingReference || "Not provided"}</td>
                  <td>{payment.amount ?? "Not provided"}</td>
                  <td>{payment.paymentMethod || "Not provided"}</td>
                  <td>{payment.transactionReference || "Not provided"}</td>

                  {/* Allow the admin to inspect an uploaded image or PDF receipt. */}
                  <td>
                    {payment.paymentProof?.dataUrl ? (
                      payment.paymentProof.type?.startsWith("image/") ? (
                        <a
                          href={payment.paymentProof.dataUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View receipt
                        </a>
                      ) : (
                        <a
                          href={payment.paymentProof.dataUrl}
                          target="_blank"
                          rel="noreferrer"
                          download={payment.paymentProof.name}
                        >
                          View PDF
                        </a>
                      )
                    ) : (
                      "Not uploaded"
                    )}
                  </td>

                  <td>
                    <span
                      className={`payment-status ${
                        payment.verificationStatus === "Verified"
                          ? "verified"
                          : payment.verificationStatus === "Rejected"
                            ? "rejected"
                            : "pending"
                      }`}
                    >
                      {payment.verificationStatus || "Pending"}
                    </span>
                  </td>

                  {/* Provide separate verify and reject actions for pending records. */}
                  <td>
                    {payment.verificationStatus === "Pending" && (
                      <div className="payment-admin-actions">
                        <button
                          className="payment-verify-btn"
                          onClick={() =>
                            updatePaymentStatus(payment, "Verified")
                          }
                        >
                          <CheckCircle size={15} />
                          Verify
                        </button>

                        <button
                          className="payment-reject-btn"
                          onClick={() =>
                            updatePaymentStatus(payment, "Rejected")
                          }
                        >
                          <XCircle size={15} />
                          Reject
                        </button>
                      </div>
                    )}

                    {payment.verificationStatus !== "Pending" && (
                      <span className="payment-completed">
                        {payment.verificationStatus}
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {/* Display a helpful message when no payment records match. */}
              {filteredPayments.length === 0 && (
                <tr>
                  <td colSpan="8">
                    <div className="admin-payments-empty">
                      <CreditCard size={34} />
                      <h3>No payment records found</h3>
                      <p>Customer-submitted payment details will appear here.</p>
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

export default AdminPaymentsPage;
