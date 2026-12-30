import { Search, CreditCard, CheckCircle, XCircle, Eye } from "lucide-react";

export default function PaymentReviewPanel({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  loading,
  error,
  loadingProof,
  noteInputs,
  setNoteInputs,
  filteredPayments,
  updatePaymentStatus,
  openProof,
}) {
  return (
    <section className="admin-payments-panel">
      <div className="admin-payments-toolbar">
        <div className="admin-payments-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search customer, booking, transaction or note..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="All">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Verified">Verified</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {error && <p className="admin-payments-error">{error}</p>}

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
              <th>Admin Note</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="9">
                  <div className="admin-payments-empty">
                    <p>Loading payments...</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredPayments.map((payment) => {
                const customerName =
                  typeof payment.customer === "object" && payment.customer
                    ? payment.customer.name
                    : payment.customer || "Customer";
                const customerEmail =
                  typeof payment.customer === "object" && payment.customer
                    ? payment.customer.email
                    : "";

                const hasProof =
                  payment.paymentProof && (payment.paymentProof.name || payment.paymentProof.type);

                const isPending = payment.verificationStatus === "Pending";

                return (
                  <tr id={"record-" + payment._id} key={payment._id}>
                    <td>
                      <strong>{customerName}</strong>
                      {customerEmail && (
                        <>
                          <br />
                          <small>{customerEmail}</small>
                        </>
                      )}
                    </td>
                    <td>{payment.bookingReference || "Not provided"}</td>
                    <td>{payment.amount ?? "Not provided"}</td>
                    <td>{payment.paymentMethod || "Not provided"}</td>
                    <td>{payment.transactionReference || "Not provided"}</td>
                    <td>
                      {hasProof ? (
                        <button
                          type="button"
                          className="payment-proof-view-btn"
                          onClick={() => openProof(payment)}
                          disabled={loadingProof}
                        >
                          <Eye size={15} />
                          {payment.paymentProof.type?.startsWith("image/")
                            ? "View Image"
                            : "View PDF"}
                        </button>
                      ) : (
                        <span>Missing proof</span>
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
                    <td>
                      {isPending ? (
                        <input
                          type="text"
                          className="payment-note-input"
                          value={noteInputs[payment._id] || ""}
                          onChange={(event) =>
                            setNoteInputs((prev) => ({
                              ...prev,
                              [payment._id]: event.target.value,
                            }))
                          }
                          placeholder="Optional admin note"
                          maxLength={500}
                        />
                      ) : (
                        <span className="payment-note-text">{payment.adminNote || "—"}</span>
                      )}
                    </td>
                    <td>
                      {isPending ? (
                        <div className="payment-admin-actions">
                          <button
                            className="payment-verify-btn"
                            onClick={() => updatePaymentStatus(payment, "Verified")}
                          >
                            <CheckCircle size={15} /> Verify
                          </button>
                          <button
                            className="payment-reject-btn"
                            onClick={() => updatePaymentStatus(payment, "Rejected")}
                          >
                            <XCircle size={15} /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="payment-completed">{payment.verificationStatus}</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
            {!loading && filteredPayments.length === 0 && (
              <tr>
                <td colSpan="9">
                  <div className="admin-payments-empty">
                    <CreditCard size={34} />
                    <h3>No payment records found</h3>
                    <p>Customer payment submissions will appear here.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
