import { phoneNumber, digits, mobileError } from "../authentication/checks";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, User, Mail, Phone } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import { useAuth } from "../../context/useAuth";
import { clearCart } from "../../utils/cartStore";
import "../../styles/components/delivery-details.css";

export default function DeliveryDetailsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const selectedBooking = location.state?.booking || {};
  const selectedItems = Array.isArray(selectedBooking.items) ? selectedBooking.items : [];

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.corporateProfile?.companyAddress || "",
    instructions: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function validateForm() {
    const next = {};
    if (!form.name.trim()) next.name = "Please enter your full name.";
    if (!form.email.trim()) next.email = "Please enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = "Please enter a valid email address.";
    if (!phoneNumber(form.phone)) next.phone = mobileError;
    if (!form.address.trim()) next.address = "Please enter your delivery address.";
    if (!selectedItems.length) next.cart = "Your cart is empty. Please select a plan first.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving || !validateForm()) return;
    setSaving(true);

    try {
      const hasCustom = selectedItems.some(
        (item) =>
          String(item.planType || "").toLowerCase() === "custom" ||
          String(item.planName || "")
            .toLowerCase()
            .includes("custom"),
      );

      if (hasCustom) {
        setErrors({
          submit:
            "Custom meal plans require a separate subscription request. Please visit the Customize page.",
        });
        setSaving(false);
        return;
      }

      const orderItems = selectedItems.map((item) => ({
        itemType: item.planId ? "plan" : item.itemType || "food",
        itemId: item.itemId || null,
        planId: item.planId || null,
        name: item.planName || item.name || "Item",
        description: item.description || "",
        quantity: item.quantity || 1,
        expectedTotal: item.price, revision: item.revision,
        duration: ["weekly", "monthly", "one_time"].includes(item.duration)
          ? item.duration
          : "one_time",
        mealSchedule: item.mealSchedule || [],
      }));

      const orderBody = {
        items: orderItems,
        contact: { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() },
        deliveryAddress: form.address.trim(),
        customerNotes: form.instructions.trim(),
        deliveryFee: 0,
      };

      const result = await apiRequest("/orders", {
        method: "POST",
        body: JSON.stringify(orderBody),
      });

      const bookingForConfirmation = {
        ...result.data,
        customer: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      };

      if (!selectedBooking.direct) clearCart();
      navigate("/booking-confirmation", {
        state: { booking: bookingForConfirmation, kind: "order" },
      });
    } catch (err) {
      setErrors({
        submit: err.message || "Unable to create order. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="delivery-page">
      <header className="delivery-header">
        <Link to={selectedBooking.direct ? "/plans/"+selectedItems[0]?.planId : "/cart"} className="delivery-back-link">
          <ArrowLeft size={19} />
          <span>{selectedBooking.direct ? "Back to Plan" : "Back to Cart"}</span>
        </Link>
        <span className="delivery-brand">KHAAO PYEEO</span>
      </header>

      <section className="delivery-card">
        <div className="delivery-title">
          <MapPin size={32} />
          <h1>Delivery Details</h1>
          <p>Please enter your contact and delivery information.</p>
        </div>

        {selectedItems.map(item=><p key={item.id}>
          {item.planName} · {item.menuType} · {item.quantity} person(s) · Rs. {item.price}
        </p>)}
        {errors.cart && <p className="delivery-error">{errors.cart}</p>}
        {errors.submit && <p className="delivery-error">{errors.submit}</p>}

        <form className="delivery-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="delivery-name">Full Name</label>
          <div className="delivery-input-wrap">
            <User size={18} />
            <input
              id="delivery-name"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="Enter your full name"
              aria-invalid={!!errors.name}
            />
          </div>
          {errors.name && <p className="delivery-error">{errors.name}</p>}

          <label htmlFor="delivery-email">Email Address</label>
          <div className="delivery-input-wrap">
            <Mail size={18} />
            <input
              id="delivery-email"
              type="email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="Enter your email address"
              aria-invalid={!!errors.email}
            />
          </div>
          {errors.email && <p className="delivery-error">{errors.email}</p>}

          <label htmlFor="delivery-phone">Contact Number</label>
          <div className="delivery-input-wrap">
            <Phone size={18} />
            <input
              id="delivery-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => handleChange("phone", digits(e.target.value))}
              placeholder="Enter your contact number"
              aria-invalid={!!errors.phone}
            />
          </div>
          {errors.phone && <p className="delivery-error">{errors.phone}</p>}

          <label htmlFor="delivery-address">Complete Delivery Address</label>
          <textarea
            id="delivery-address"
            rows="3"
            value={form.address}
            onChange={(e) => handleChange("address", e.target.value)}
            placeholder="House number, street, area and city"
            aria-invalid={!!errors.address}
          />
          {errors.address && <p className="delivery-error">{errors.address}</p>}

          <label htmlFor="delivery-instructions">Additional Delivery Instructions (Optional)</label>
          <textarea
            id="delivery-instructions"
            rows="2"
            value={form.instructions}
            onChange={(e) => handleChange("instructions", e.target.value)}
            placeholder="Any helpful directions for delivery"
          />

          <button type="submit" className="delivery-submit-button" disabled={saving}>
            {saving ? "Saving Booking..." : "Continue to Booking Confirmation"}
          </button>
        </form>

        <p className="delivery-demo-note">Your meal schedule is reserved at checkout. Payment verification activates the plan.</p>
      </section>
    </main>
  );
}
