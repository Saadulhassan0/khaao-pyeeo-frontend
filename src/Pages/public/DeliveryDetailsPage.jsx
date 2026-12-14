
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, User, Mail, Phone } from "lucide-react";
import {
  addRecord,
  deleteRecord,
} from "../../services/dataService";
import { useAuth } from "../../context/AuthContext";
import "../../styles/components/delivery-details.css";

export default function DeliveryDetailsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // Read the selected cart items passed from the Cart page.
  const selectedBooking = location.state?.booking || {};
  const selectedItems = Array.isArray(selectedBooking.items)
    ? selectedBooking.items : [];

  // Store customer contact and delivery information.
  const [form, setForm] = useState({
    name: "", email: user?.email || "", phone: "",
    address: "", instructions: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Update one field and clear its previous validation error.
  function handleChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: "" }));
  }

  // Validate all required information before creating records.
  function validateForm() {
    const next = {};
    if (!form.name.trim()) next.name = "Please enter your full name.";
    if (!form.email.trim()) next.email = "Please enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = "Please enter a valid email address.";
    if (!form.phone.trim()) next.phone = "Please enter your contact number.";
    if (!form.address.trim()) next.address = "Please enter your delivery address.";
    if (!selectedItems.length)
      next.cart = "Your cart is empty. Please select a plan first.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  // Save the booking and its subscription as one linked checkout operation.
  function handleSubmit(event) {
    event.preventDefault();
    if (saving || !validateForm()) return;
    setSaving(true);

    const totalAmount = selectedItems.reduce(
      (total, item) => total + Number(item.price || 0), 0
    );
    const reference = `KP-${Date.now().toString().slice(-8)}`;
    const planSummary = selectedItems
      .map(item => `${item.planName} (${item.menuType})`).join(", ");
    const isCustom = selectedItems.some(item =>
      String(item.planType || "").toLowerCase() === "custom" ||
      String(item.planName || "").toLowerCase().includes("custom")
    );
    const duration = [...new Set(
      selectedItems.map(item => item.menuType).filter(Boolean)
    )].join(", ");

    // Prepare the booking with a shared reference for its subscription.
    const bookingRecord = {
      id: reference,
      reference,
      customer: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      customerType: user?.role === "corporate" ? "Corporate" : "Individual",
      customerEmail: user?.email || form.email.trim(),
      subscriptionType: isCustom ? "Custom" : "Predefined",
      planName: isCustom ? "" : planSummary,
      customSummary: isCustom ? planSummary : "",
      duration: duration || "Not provided",
      price: totalAmount,
      totalAmount,
      items: selectedItems,
      address: form.address.trim(),
      instructions: form.instructions.trim(),
      status: "Pending",
      paymentStatus: "Pending",
      createdAt: new Date().toISOString(),
    };

    const savedBooking = addRecord("bookings", bookingRecord);
    if (!savedBooking) {
      setSaving(false);
      setErrors({ submit: "Unable to save your booking. Please try again." });
      return;
    }

    // Link the subscription to the exact saved booking ID and reference.
    const subscriptionRecord = {
      bookingId: savedBooking.id,
      bookingReference: savedBooking.reference,
      customer: savedBooking.customer,
      customerEmail: savedBooking.customerEmail,
      customerType: savedBooking.customerType,
      subscriptionType: savedBooking.subscriptionType,
      planName: savedBooking.planName,
      customSummary: savedBooking.customSummary,
      duration: savedBooking.duration,
      price: savedBooking.price,
      startDate: "",
      endDate: "",
      paymentStatus: "Pending",
      status: "Pending",
    };

    const savedSubscription = addRecord("subscriptions", subscriptionRecord);

    // Roll back the booking if its linked subscription could not be saved.
    if (!savedSubscription) {
      const rolledBack = deleteRecord("bookings", savedBooking.id);
      setSaving(false);
      setErrors({
        submit: rolledBack
          ? "Subscription could not be saved. The incomplete booking was removed. Please try again."
          : "Subscription could not be saved, and the booking cleanup failed. Please contact the administrator.",
      });
      return;
    }

    // Continue only when both linked records have been saved.
    navigate("/booking-confirmation", {
      state: { booking: savedBooking, subscription: savedSubscription },
    });
  }

  return (
    <main className="delivery-page">
      <header className="delivery-header">
        <Link to="/cart" className="delivery-back-link">
          <ArrowLeft size={19} /><span>Back to Cart</span>
        </Link>
        <span className="delivery-brand">KHAAO PYEEO</span>
      </header>

      <section className="delivery-card">
        <div className="delivery-title">
          <MapPin size={32} />
          <h1>Delivery Details</h1>
          <p>Please enter your contact and delivery information.</p>
        </div>

        {errors.cart && <p className="delivery-error">{errors.cart}</p>}
        {errors.submit && <p className="delivery-error">{errors.submit}</p>}

        <form className="delivery-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="delivery-name">Full Name</label>
          <div className="delivery-input-wrap">
            <User size={18} />
            <input id="delivery-name" value={form.name}
              onChange={e => handleChange("name", e.target.value)}
              placeholder="Enter your full name" aria-invalid={!!errors.name} />
          </div>
          {errors.name && <p className="delivery-error">{errors.name}</p>}

          <label htmlFor="delivery-email">Email Address</label>
          <div className="delivery-input-wrap">
            <Mail size={18} />
            <input id="delivery-email" type="email" value={form.email}
              onChange={e => handleChange("email", e.target.value)}
              placeholder="Enter your email address" aria-invalid={!!errors.email} />
          </div>
          {errors.email && <p className="delivery-error">{errors.email}</p>}

          <label htmlFor="delivery-phone">Contact Number</label>
          <div className="delivery-input-wrap">
            <Phone size={18} />
            <input id="delivery-phone" type="tel" value={form.phone}
              onChange={e => handleChange("phone", e.target.value)}
              placeholder="Enter your contact number" aria-invalid={!!errors.phone} />
          </div>
          {errors.phone && <p className="delivery-error">{errors.phone}</p>}

          <label htmlFor="delivery-address">Complete Delivery Address</label>
          <textarea id="delivery-address" rows="3" value={form.address}
            onChange={e => handleChange("address", e.target.value)}
            placeholder="House number, street, area and city"
            aria-invalid={!!errors.address} />
          {errors.address && <p className="delivery-error">{errors.address}</p>}

          <label htmlFor="delivery-instructions">
            Additional Delivery Instructions (Optional)
          </label>
          <textarea id="delivery-instructions" rows="2" value={form.instructions}
            onChange={e => handleChange("instructions", e.target.value)}
            placeholder="Any helpful directions for delivery" />

          <button type="submit" className="delivery-submit-button" disabled={saving}>
            {saving ? "Saving Booking..." : "Continue to Booking Confirmation"}
          </button>
        </form>

        <p className="delivery-demo-note">
          Booking records are currently saved in this browser for frontend
          testing. They are not yet stored in MongoDB.
        </p>
      </section>
    </main>
  );
}
