
// Import navigation and icons for the booking confirmation page.
import { Link, useLocation } from "react-router-dom";
import {
  CheckCircle,
  ClipboardList,
  MessageCircle,
  Home,
  CreditCard,
} from "lucide-react";
import "../../styles/components/booking-confirmation.css";

// Add the verified business WhatsApp number here when available.
// Use the country code followed by digits, without + or spaces.
const WHATSAPP_BUSINESS_NUMBER = "";

export default function BookingConfirmationPage() {
  const location = useLocation();

  // Read the complete booking passed from the Delivery Details page.
  const booking = location.state?.booking || null;
  const bookingItems = Array.isArray(booking?.items) ? booking.items : [];

  // Prepare a safe fallback for direct visits to this page.
  const displayBooking = booking || {
    reference: "KP-DEMO-001",
    plan: "Selected subscription",
    duration: "Selected duration",
    customer: "Customer details will appear here",
    status: "Pending confirmation",
    paymentStatus: "Pending",
    totalAmount: null,
  };

  // Build a WhatsApp message containing the complete booking summary.
  const message = [
    "Hello KHAAO PYEEO, I have submitted a booking request.",
    `Booking Reference: ${displayBooking.reference}`,
    `Customer: ${displayBooking.customer}`,
    ...bookingItems.map(
      (item) =>
        `${item.planName} - ${item.menuType} - Amount: ${item.price}`
    ),
    `Total Amount: ${displayBooking.totalAmount ?? "To be confirmed"}`,
  ].join("\n");

  // Create the WhatsApp link only when a business number is configured.
  const whatsappUrl = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <main className="booking-confirmation-page">
      <section className="confirmation-card">
        {/* Display the successful submission icon and page heading. */}
        <div className="confirmation-icon">
          <CheckCircle size={54} />
        </div>

        <p className="confirmation-label">KHAAO PYEEO</p>
        <h1>Booking Request Submitted!</h1>

        <p className="confirmation-description">
          Thank you for choosing KHAAO PYEEO. Your booking request has been
          recorded in this demo interface.
        </p>

        {/* Display the unique reference for this booking request. */}
        <div className="booking-reference">
          <span>Booking Reference</span>
          <strong>{displayBooking.reference}</strong>
        </div>

        {/* Display all selected plans and their individual prices. */}
        <div className="booking-summary">
          <h2>
            <ClipboardList size={20} />
            Booking Summary
          </h2>

          {bookingItems.length > 0 ? (
            bookingItems.map((item) => (
              <div className="summary-row" key={item.id}>
                <span>
                  {item.planName} - {item.menuType}
                  <small>{item.meals}</small>
                </span>
                <strong>{item.price}</strong>
              </div>
            ))
          ) : (
            <>
              <div className="summary-row">
                <span>Selected Plan</span>
                <strong>{displayBooking.plan}</strong>
              </div>
              <div className="summary-row">
                <span>Duration</span>
                <strong>{displayBooking.duration}</strong>
              </div>
            </>
          )}

          {/* Display the combined amount for the complete booking. */}
          <div className="summary-row">
            <span>Total Amount</span>
            <strong>
              {displayBooking.totalAmount ?? "To be confirmed"}
            </strong>
          </div>

          {/* Display customer and booking status information. */}
          <div className="summary-row">
            <span>Customer</span>
            <strong>{displayBooking.customer}</strong>
          </div>

          <div className="summary-row">
            <span>Booking Status</span>
            <strong className="pending-status">
              {displayBooking.status}
            </strong>
          </div>

          <div className="summary-row">
            <span>Payment Status</span>
            <strong className="pending-status">
              {displayBooking.paymentStatus}
            </strong>
          </div>
        </div>

        {/* Explain that this frontend prototype does not confirm real bookings. */}
        <p className="confirmation-note">
          This is a frontend demo. No real booking has been sent or confirmed
          yet.
        </p>

        {/* Offer WhatsApp only after the business number is configured. */}
        {WHATSAPP_BUSINESS_NUMBER ? (
          <a
            className="whatsapp-confirmation-button"
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={19} />
            Continue on WhatsApp
          </a>
        ) : (
          <button
            className="whatsapp-confirmation-button disabled"
            type="button"
            disabled
          >
            <MessageCircle size={19} />
            WhatsApp Number Not Configured
          </button>
        )}
        {/* Allow the customer to continue to the payment information page. */}
<Link
  to="/payment-information"
  state={{ booking }}
  className="whatsapp-confirmation-button"
>
  <CreditCard size={19} />
  Continue to Payment
</Link>

        {/* Provide a route back to the public homepage. */}
        {/* Return the customer to their dashboard after booking. */}
<Link to="/customer" className="confirmation-home-link">
  <Home size={18} />
  Back to Home
</Link>
      </section>
    </main>
  );
}
