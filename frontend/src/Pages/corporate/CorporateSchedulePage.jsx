import { useInitialLoad } from "../../hooks/useInitialLoad";
import CorporateSidebar from "./CorporateSidebar";
import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Utensils, Clock3, Truck, RefreshCw } from "lucide-react";

import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import "../../styles/layouts/corporate-schedule.css";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const statusLabels = {
  pending: "Pending",
  active: "Active",
  paused: "Paused",
  completed: "Completed",
  cancelled: "Cancelled",
  expired: "Expired",
};

function statusLabel(value) {
  if (!value) return "Pending";
  return statusLabels[String(value).toLowerCase()] || value;
}

function pickSubscription(subscriptions) {
  if (!Array.isArray(subscriptions) || subscriptions.length === 0) {
    return null;
  }

  const hasSchedule = (sub) => Array.isArray(sub.mealSchedule) && sub.mealSchedule.length > 0;

  const activeWithSchedule = subscriptions.find(
    (sub) => String(sub.status || "").toLowerCase() === "active" && hasSchedule(sub),
  );
  if (activeWithSchedule) return activeWithSchedule;

  return subscriptions.find(hasSchedule) || null;
}

function getMealForDay(subscription, day) {
  if (!subscription) return null;
  return (subscription.mealSchedule || []).find((entry) => entry.day === day) || null;
}

export default function CorporateSchedulePage() {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSchedule() {
    try {
      setLoading(true);
      setError("");
      const result = await apiRequest("/subscriptions/my");
      const list = Array.isArray(result.data) ? result.data : [];
      setSubscription(pickSubscription(list));
    } catch (err) {
      setError(err.message || "Unable to load the corporate meal schedule.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadSchedule);

  const planLabel = subscription
    ? subscription.subscriptionType === "custom"
      ? "Custom Subscription"
      : subscription.planName || "Selected Plan"
    : "";

  return (
    <div className="customer-dashboard corporate-dashboard">
      <CorporateSidebar />

      <main className="customer-dashboard-content">
        <header className="corporate-schedule-header">
          <div>
            <span className="corporate-schedule-eyebrow">CORPORATE ACCOUNT</span>
            <h1>Corporate Schedule</h1>
            <p>View your company's selected weekday meals.</p>
          </div>
          <div className="corporate-schedule-header-actions">
            <button
              type="button"
              className="corporate-schedule-refresh"
              onClick={loadSchedule}
              disabled={loading}
              aria-label="Refresh meal schedule"
            >
              <RefreshCw size={16} />
              {loading ? "Loading..." : "Refresh"}
            </button>
            <CalendarDays size={34} />
          </div>
        </header>

        {error && (
          <section className="corporate-schedule-card">
            <p className="corporate-schedule-note" role="alert">
              {error}
            </p>
          </section>
        )}

        {!error && (
          <>
            <section className="corporate-schedule-summary">
              <div className="corporate-schedule-summary-icon">
                <Utensils size={24} />
              </div>
              <div>
                <h2>{subscription ? planLabel : "Weekly Meal Schedule"}</h2>
                <p>
                  {subscription
                    ? `${subscription.duration || ""} · Monday to Friday`
                    : "Monday to Friday · 5 meals per week"}
                </p>
              </div>
            </section>

            <section className="corporate-schedule-card">
              <div className="corporate-schedule-card-heading">
                <h2>Meal Delivery Days</h2>
                <span>{subscription ? statusLabel(subscription.status) : "Menu not selected"}</span>
              </div>

              <div className="corporate-weekdays">
                {weekdays.map((day) => (
                  <div className="corporate-weekday" key={day}>
                    <CalendarDays size={19} />
                    <span>{day}</span>
                  </div>
                ))}
              </div>

              {loading ? (
                <p className="corporate-schedule-note">Loading meal schedule...</p>
              ) : subscription ? (
                <div className="corporate-selected-meals">
                  {weekdays.map((day) => {
                    const entry = getMealForDay(subscription, day);
                    const meal = entry?.description ? { name: entry.description } : entry?.meal;
                    const mealName =
                      typeof meal === "object" && meal
                        ? meal.name
                        : typeof meal === "string"
                          ? meal
                          : "Meal not assigned";
                    const mealImage = typeof meal === "object" && meal ? meal.image : "";

                    return (
                      <div className="corporate-selected-meal" key={day}>
                        <div className="corporate-meal-display">
                          {mealImage ? (
                            <img src={mealImage} alt={mealName} className="corporate-meal-image" />
                          ) : (
                            <div className="corporate-meal-placeholder">
                              <Utensils size={22} />
                            </div>
                          )}
                          <div>
                            <strong>{day}</strong>
                            <p>{mealName}</p>
                          </div>
                        </div>
                        <span>
                          <Clock3 size={14} />
                          {statusLabel(subscription.status)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="corporate-schedule-empty">
                  <div className="corporate-schedule-empty-icon">
                    <Clock3 size={30} />
                  </div>
                  <h3>No Menu Selected</h3>
                  <p>
                    Your company's meal schedule will appear here after the subscription request is
                    accepted by the administrator.
                  </p>
                  <Link to="/corporate/buy-plans">Browse Available Plans</Link>
                </div>
              )}
            </section>

            <section className="corporate-schedule-note">
              <Truck size={22} />
              <div>
                <h3>Delivery Information</h3>
                <p>
                  Delivery dates and delivery status are shown separately when they become
                  available.
                </p>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
