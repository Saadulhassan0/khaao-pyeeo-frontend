
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Upload, CreditCard } from "lucide-react";
import { addRecord, getRecords, updateRecord } from "../../services/dataService";
import { clearCart } from "../../utils/cartStore";
import "../../styles/components/payment-information.css";

// Keep receiving account details as placeholders until the business supplies them.
const PAYMENT_ACCOUNTS = {
  JazzCash: {
    title: "JazzCash Account",
    accountTitle: "Business account details to be added",
    accountNumber: "Account number to be added",
  },
  Easypaisa: {
    title: "Easypaisa Account",
    accountTitle: "Business account details to be added",
    accountNumber: "Account number to be added",
  },
  "Bank Transfer": {
    title: "Bank Transfer Details",
    accountTitle: "Bank account title to be added",
    accountNumber: "Bank account number to be added",
  },
};

export default function PaymentInformationPage() {
  const location = useLocation();
  const navigate = useNavigate();

  // Read the booking passed from the confirmation page.
  const booking = location.state?.booking || {};

  // Store the selected payment method and customer transaction details.
  const [paymentMethod, setPaymentMethod] = useState("JazzCash");
  const [transactionReference, setTransactionReference] = useState("");
  const [paymentProof, setPaymentProof] = useState(null);
  const [proofPreview, setProofPreview] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Read the selected account instructions for the chosen payment method.
  const accountDetails = PAYMENT_ACCOUNTS[paymentMethod];

  // Convert a small receipt image to a data URL for this browser-only demo.
  function handleProofChange(event) {
    const file = event.target.files?.[0];

    setError("");
    setPaymentProof(null);
    setProofPreview("");

    if (!file) return;

    if (file.size > 1500000) {
      setError("Please choose a receipt file smaller than 1.5 MB.");
      event.target.value = "";
      return;
    }

    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      setError("Please upload an image or PDF receipt.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setPaymentProof({
        name: file.name,
        type: file.type,
        dataUrl: reader.result,
      });

      if (file.type.startsWith("image/")) {
        setProofPreview(reader.result);
      }
    };

    reader.onerror = () => setError("Unable to read this receipt file.");
    reader.readAsDataURL(file);
  }

  // Submit the payment record and update matching frontend records.
  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!booking.reference) {
      setError("Booking reference is missing. Please return to your booking confirmation.");
      return;
    }

    if (!transactionReference.trim()) {
      setError("Please enter your transaction reference.");
      return;
    }

    const paymentRecord = addRecord("payments", {
      bookingReference: booking.reference,
      customer: booking.customer || "Customer",
      customerEmail: booking.email || "",
      amount: booking.totalAmount ?? "",
      paymentMethod,
      transactionReference: transactionReference.trim(),
      paymentProof: paymentProof
        ? {
            name: paymentProof.name,
            type: paymentProof.type,
            dataUrl: paymentProof.dataUrl,
          }
        : null,
      verificationStatus: "Pending",
    });

    if (!paymentRecord) {
      setError("Payment details could not be saved. Please try again.");
      return;
    }

    // Keep the booking payment status pending until admin verification.
    const bookings = getRecords("bookings");
    const matchingBooking = bookings.find(
      (item) =>
        item.reference === booking.reference ||
        item.bookingReference === booking.reference
    );

    if (matchingBooking) {
      updateRecord("bookings", matchingBooking.id, {
        paymentStatus: "Pending",
      });
    }

    // Keep any matching subscription payment status pending as well.
    const subscriptions = getRecords("subscriptions");

    subscriptions
      .filter(
        (item) =>
          item.bookingReference === booking.reference ||
          item.bookingId === booking.reference
      )
      .forEach((item) =>
        updateRecord("subscriptions", item.id, {
          paymentStatus: "Pending",
        })
      );

    // Clear the active cart only after the payment record is saved.
    clearCart();
    setSubmitted(true);
  }

  return (
    <main className="payment-page">
      <section className="payment-container">
        {/* Provide a route back to the customer dashboard. */}
        <Link to="/customer" className="payment-back-link">
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        {/* Display the payment page heading. */}
        <div className="payment-heading">
          <CreditCard size={34} />
          <div>
            <p>KHAAO PYEEO</p>
            <h1>Payment Information</h1>
          </div>
        </div>

        {/* Show the booking amount and reference being paid. */}
        <div className="bank-details-card">
          <h2>Booking Summary</h2>
          <div className="bank-detail-row">
            <span>Booking Reference</span>
            <strong>{booking.reference || "Not available"}</strong>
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

        {/* Let the customer select one of the supported manual payment methods. */}
        <form className="payment-form" onSubmit={handleSubmit}>
          <h2>Select Payment Method</h2>

          <label htmlFor="payment-method">Payment Method</label>
          <select
            id="payment-method"
            value={paymentMethod}
            onChange={(event) => setPaymentMethod(event.target.value)}
            disabled={submitted}
          >
            <option value="JazzCash">JazzCash</option>
            <option value="Easypaisa">Easypaisa</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>

          {/* Show the selected receiving account details without inventing values. */}
          <div className="bank-details-card">
            <h2>{accountDetails.title}</h2>
            <div className="bank-detail-row">
              <span>Account Title</span>
              <strong>{accountDetails.accountTitle}</strong>
            </div>
            <div className="bank-detail-row">
              <span>Account / Number</span>
              <strong>{accountDetails.accountNumber}</strong>
            </div>
          </div>

          {/* Collect the transaction reference for manual admin verification. */}
          <label htmlFor="transaction-reference">
            Transaction Reference
          </label>
          <input
            id="transaction-reference"
            type="text"
            value={transactionReference}
            onChange={(event) => setTransactionReference(event.target.value)}
            placeholder="Enter your transaction reference"
            required
            disabled={submitted}
          />

          {/* Allow the customer to attach an optional receipt. */}
          <label htmlFor="payment-proof">Payment Proof (Optional)</label>
          <label className="payment-upload" htmlFor="payment-proof">
            <Upload size={20} />
            <span>{paymentProof?.name || "Choose a receipt image or PDF"}</span>
          </label>
          <input
            id="payment-proof"
            type="file"
            accept="image/*,.pdf"
            onChange={handleProofChange}
            hidden
            disabled={submitted}
          />

          {/* Show an image preview before submission when an image is selected. */}
          {proofPreview && (
            <img
              src={proofPreview}
              alt="Selected payment receipt preview"
              style={{ width: "100%", maxHeight: "240px", objectFit: "contain" }}
            />
          )}

          {error && <p className="payment-pending-message">{error}</p>}

          {/* Save the payment for admin review and prevent duplicate submission. */}
          <button type="submit" disabled={submitted}>
            {submitted ? "Payment Details Submitted" : "Submit Payment Details"}
          </button>

          {submitted && (
            <p className="payment-pending-message">
              Your payment details have been saved for admin verification.
              Payment status: Pending.
            </p>
          )}
        </form>

        {/* Explain the manual verification process. */}
        <div className="payment-status-note">
          <strong>Payment Status: Pending</strong>
          <p>An administrator must verify your payment before it is marked as verified.</p>
        </div>
      </section>
    </main>
  );
}
