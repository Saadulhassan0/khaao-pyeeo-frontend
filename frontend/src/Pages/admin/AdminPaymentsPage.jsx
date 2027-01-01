import { useInitialLoad } from "../../hooks/useInitialLoad";
import PaymentReviewPanel from "./PaymentReviewPanel";
import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-payments.css";

function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedProof, setSelectedProof] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadingProof, setLoadingProof] = useState(false);

  const [noteInputs, setNoteInputs] = useState({});

  async function loadPayments(background = false) {
    try {
      if (background !== true) setLoading(true);
      const result = await apiRequest("/payments");
      setPayments(result.payments || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load payments.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadPayments, true);

  const filteredPayments = useMemo(
    () =>
      payments.filter((payment) => {
        const customerName =
          typeof payment.customer === "object" && payment.customer
            ? payment.customer.name
            : payment.customer || "";
        const customerEmail =
          typeof payment.customer === "object" && payment.customer ? payment.customer.email : "";

        const text = [
          customerName,
          customerEmail,
          payment.bookingReference,
          payment.paymentMethod,
          payment.transactionReference,
          payment.adminNote,
        ]
          .join(" ")
          .toLowerCase();

        return (
          text.includes(search.toLowerCase()) &&
          (statusFilter === "All" || payment.verificationStatus === statusFilter)
        );
      }),
    [payments, search, statusFilter],
  );

  async function updatePaymentStatus(payment, verificationStatus) {
    try {
      await apiRequest(`/payments/${payment._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: verificationStatus,
          adminNote: noteInputs[payment._id] || "",
        }),
      });
      setNoteInputs((prev) => {
        const next = { ...prev };
        delete next[payment._id];
        return next;
      });
      await loadPayments();
    } catch (err) {
      setError(err.message || "Unable to update payment status.");
    }
  }

  async function openProof(payment) {
    if (!payment.paymentProof) return;
    setLoadingProof(true);
    setError("");
    try {
      const result = await apiRequest(`/payments/${payment._id}/proof`);
      setSelectedProof(result.paymentProof);
    } catch (err) {
      setError(err.message || "Unable to load payment proof.");
    } finally {
      setLoadingProof(false);
    }
  }

  return (
    <div className="admin-payments-page">
      <header className="admin-payments-header">
        <div>
          <h1>Payment Management</h1>
          <p>Review customer payments and inspect uploaded proof.</p>
        </div>
        <div className="admin-payments-count">
          <span>Total Payments</span>
          <strong>{payments.length}</strong>
        </div>
      </header>

      <PaymentReviewPanel
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        loading={loading}
        error={error}
        loadingProof={loadingProof}
        noteInputs={noteInputs}
        setNoteInputs={setNoteInputs}
        filteredPayments={filteredPayments}
        updatePaymentStatus={updatePaymentStatus}
        openProof={openProof}
      />

      {selectedProof && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Payment proof preview"
          onClick={() => setSelectedProof(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(0,0,0,0.78)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              background: "#fff",
              color: "#111",
              borderRadius: 12,
              padding: 16,
              width: "min(900px, 100%)",
              maxHeight: "90vh",
              overflow: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <strong>{selectedProof.name || "Payment proof"}</strong>
              <button
                type="button"
                onClick={() => setSelectedProof(null)}
                aria-label="Close proof preview"
              >
                <X size={22} />
              </button>
            </div>
            {selectedProof.type?.startsWith("image/") ||
            selectedProof.dataUrl?.startsWith("data:image/") ? (
              <img
                src={selectedProof.dataUrl}
                alt="Customer payment proof"
                style={{
                  display: "block",
                  maxWidth: "100%",
                  maxHeight: "75vh",
                  margin: "auto",
                  objectFit: "contain",
                }}
              />
            ) : (
              <iframe
                title="Customer payment PDF proof"
                src={selectedProof.dataUrl}
                style={{ width: "100%", height: "75vh", border: 0 }}
              />
            )}
            <a href={selectedProof.dataUrl} download={selectedProof.name || "payment-proof"}>
              Download submitted proof
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPaymentsPage;
