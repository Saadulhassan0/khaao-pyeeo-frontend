import { ArrowLeft, Upload, CreditCard } from "lucide-react";

export default function PaymentForm({
  navigate,
  booking,
  paymentMethod,
  setPaymentMethod,
  transactionReference,
  setTransactionReference,
  paymentProof,
  proofPreview,
  error,
  submitted,
  saving,
  setCopiedField,
  loadingSettings,
  settingsError,
  retrySettings,
  accountDetails,
  handleProofChange,
  handleSubmit,
  renderCopyRow,
}) {
  return (
    <main className="payment-page">
      <section className="payment-container">
        <button
          type="button"
          className="payment-back-link"
          onClick={() => navigate(window.history.state?.idx ? -1 : "/plans")}
        >
          <ArrowLeft size={18} /> Back
        </button>

        <div className="payment-heading">
          <CreditCard size={34} />
          <div>
            <p>KHAAO PYEEO</p>
            <h1>Payment Information</h1>
          </div>
        </div>

        <div className="bank-details-card">
          <h2>Booking Summary</h2>
          <div className="bank-detail-row">
            <span>Booking Reference</span>
            <strong>{booking.reference || "—"}</strong>
          </div>
          <div className="bank-detail-row">
            <span>Customer</span>
            <strong>{booking.customer || "Not available"}</strong>
          </div>
          <div className="bank-detail-row">
            <span>Amount</span>
            <strong>{booking.totalAmount ?? "To be confirmed"}</strong>
          </div>
        </div>

        <form className="payment-form" onSubmit={handleSubmit}>
          <h2>Select Payment Method</h2>
          <label htmlFor="payment-method">Payment Method</label>
          <select
            id="payment-method"
            value={paymentMethod}
            onChange={(event) => {
              setPaymentMethod(event.target.value);
              setCopiedField("");
            }}
            disabled={submitted}
          >
            <option value="JazzCash">JazzCash</option>
            <option value="Easypaisa">Easypaisa</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>

          <div className="bank-details-card">
            <h2>{accountDetails.title}</h2>
            {settingsError ? (
              <p role="alert">Payment details could not load. <button type="button" onClick={retrySettings}>Retry</button></p>
            ) : loadingSettings ? (
              <p>Loading account details...</p>
            ) : (
              <>
                {paymentMethod === "Bank Transfer" &&
                  renderCopyRow("Bank Name", accountDetails.bankName, "bank")}
                {renderCopyRow("Account Title", accountDetails.accountTitle, "title")}
                {renderCopyRow("Account Number", accountDetails.accountNumber, "number")}
                {paymentMethod === "Bank Transfer" &&
                  renderCopyRow("IBAN", accountDetails.iban, "iban")}
              </>
            )}
            <p>Transfer the payment to the selected account, then submit your proof.</p>
          </div>

          <label htmlFor="transaction-reference">Transaction Reference *</label>
          <input
            id="transaction-reference"
            type="text"
            value={transactionReference}
            onChange={(event) => setTransactionReference(event.target.value)}
            placeholder="Enter your transaction reference"
            required
            disabled={submitted}
          />

          <label htmlFor="payment-proof">Payment Proof — Required *</label>
          <label className="payment-upload" htmlFor="payment-proof">
            <Upload size={20} />
            <span>{paymentProof?.name || "Choose screenshot, photo or PDF"}</span>
          </label>
          <input
            id="payment-proof"
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={handleProofChange}
            hidden
            required
            disabled={submitted}
          />

          {proofPreview && (
            <img
              src={proofPreview}
              alt="Payment proof preview"
              style={{
                width: "100%",
                maxHeight: "240px",
                objectFit: "contain",
              }}
            />
          )}
          {paymentProof?.type === "application/pdf" && <p>Selected PDF: {paymentProof.name}</p>}

          {error && <p className="payment-pending-message">{error}</p>}

          <button type="submit" disabled={submitted || saving || loadingSettings || settingsError}>
            {submitted
              ? "Payment Details Submitted"
              : saving
                ? "Submitting..."
                : "Submit Payment Details"}
          </button>

          {submitted && (
            <p className="payment-pending-message">
              Your payment details and proof have been saved. Status: Pending admin verification.
            </p>
          )}
        </form>

        <div className="payment-status-note">
          <strong>Payment Status: Pending</strong>
          <p>An administrator must inspect your proof and verify your payment.</p>
        </div>
      </section>
    </main>
  );
}
