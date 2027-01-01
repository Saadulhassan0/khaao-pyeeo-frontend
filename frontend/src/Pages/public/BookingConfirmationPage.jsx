import { whatsappDigits } from "./landing";
import { useState } from "react";
import { useInitialLoad } from "../../hooks/useInitialLoad";
import { fetchPublicWebsiteSettings } from "../../services/websiteSettingsService";
import "../../styles/components/authentication.css";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle, ClipboardList, MessageCircle, Home, CreditCard } from "lucide-react";
import "../../styles/components/booking-confirmation.css";

import { dashboard } from "../../dashboard";
import { useAuth } from "../../context/useAuth";
export default function BookingConfirmationPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [WHATSAPP_BUSINESS_NUMBER, setNumber] = useState("");
  const [failed, setFailed] = useState(false);
  async function loadContact() {
    setFailed(false);
    try {
      const details = await fetchPublicWebsiteSettings();
      setNumber(whatsappDigits(details.whatsapp));
    } catch {
      setNumber("");
      setFailed(true);
    }
  }
  useInitialLoad(loadContact);

  const booking = location.state?.booking || null;
  const bookingItems = Array.isArray(booking?.items) ? booking.items : [];

  if (!booking)
    return (
      <main className="auth-page">
        <section className="auth-card">
          <h1>No recent booking</h1>
          <Link to="/plans">Browse plans</Link>
        </section>
      </main>
    );
  const displayBooking = booking;
  const message = [
    "Hello KHAAO PYEEO, I have submitted a booking request.",
    `Booking Reference: ${displayBooking.reference}`,
    `Customer: ${displayBooking.customer}`,
    ...bookingItems.map((item) => `${item.name} - ${item.duration} - Amount: ${item.lineTotal}`),
    `Total Amount: ${displayBooking.totalAmount ?? "To be confirmed"}`,
  ].join("\n");

  const whatsappUrl = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <main className="booking-confirmation-page">
      <section className="confirmation-card">
        <div className="confirmation-icon">
          <CheckCircle size={54} />
        </div>

        <p className="confirmation-label">KHAAO PYEEO</p>
        <h1>Booking Request Submitted!</h1>
        {failed && <p role="alert">Could not load WhatsApp contact details. <button type="button" onClick={loadContact}>Retry</button></p>}

        <p className="confirmation-description">
          Thank you for choosing KHAAO PYEEO. Your booking request has been saved. Your reference is
          below.
        </p>

        <div className="booking-reference">
          <span>Booking Reference</span>
          <strong>{displayBooking.reference}</strong>
        </div>

        <div className="booking-summary">
          <h2>
            <ClipboardList size={20} />
            Booking Summary
          </h2>

          {bookingItems.length > 0 ? (
            bookingItems.map((item, index) => (
              <div className="summary-row" key={index}>
                <span>
                  {item.name} - {item.duration}
                  <small>{"Quantity: " + item.quantity}</small>
                </span>
                <strong>{item.lineTotal}</strong>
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

          <div className="summary-row">
            <span>Total Amount</span>
            <strong>{displayBooking.totalAmount ?? "To be confirmed"}</strong>
          </div>

          <div className="summary-row">
            <span>Customer</span>
            <strong>{displayBooking.customer}</strong>
          </div>

          <div className="summary-row">
            <span>Booking Status</span>
            <strong className="pending-status">{displayBooking.status}</strong>
          </div>

          <div className="summary-row">
            <span>Payment Status</span>
            <strong className="pending-status">{displayBooking.paymentStatus}</strong>
          </div>
        </div>

        <p className="confirmation-note">
          Payment and menu approval are required before deliveries begin.
        </p>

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
          <button className="whatsapp-confirmation-button disabled" type="button" disabled>
            <MessageCircle size={19} />
            WhatsApp Number Not Configured
          </button>
        )}

        <Link
          to="/payment-information"
          state={{ booking }}
          className="whatsapp-confirmation-button"
        >
          <CreditCard size={19} />
          Continue to Payment
        </Link>

        <Link to={dashboard(user)} className="confirmation-home-link">
          <Home size={18} />
          Back to Home
        </Link>
      </section>
    </main>
  );
}
