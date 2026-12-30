import { useInitialLoad } from "../../hooks/useInitialLoad";
import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Clock3, RefreshCw, Utensils } from "lucide-react";
import CustomerSidebar from "./CustomerSidebar";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/customer.css";
import "../../styles/layouts/customer-meal-schedule.css";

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

export default function CustomerMealSchedulePage() {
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
      setError(err.message || "Unable to load your meal schedule.");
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
    <main className="customer-dashboard">
      <CustomerSidebar />

      <section className="customer-dashboard-content customer-schedule-content">
        <header className="customer-welcome">
          <div>
            <h1>Meal Schedule</h1>
            <p>View your selected weekday meals.</p>
          </div>
          <button
            type="button"
            className="schedule-refresh-button"
            onClick={loadSchedule}
            disabled={loading}
            aria-label="Refresh meal schedule"
          >
            <RefreshCw size={16} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </header>

        {error && (
          <section className="schedule-section">
            <p className="schedule-note" role="alert">
              {error}
            </p>
          </section>
        )}

        {!error && (
          <>
            <section className="schedule-summary">
              <div className="schedule-summary-icon">
                <CalendarDays size={24} />
              </div>

              <div>
                <h2>{subscription ? planLabel : "Weekly Meal Schedule"}</h2>
                <p>
                  {subscription
                    ? `${subscription.duration || ""} · Monday to Friday`
                    : "5 meals per week · Monday to Friday"}
                </p>
              </div>
            </section>

            <section className="schedule-section">
              <div className="schedule-heading">
                <h2>Your Scheduled Meals</h2>
                <span>Weekdays Only</span>
              </div>

              {loading ? (
                <p className="schedule-note">Loading meal schedule...</p>
              ) : subscription ? (
                <div className="schedule-table-wrapper">
                  <table className="schedule-table">
                    <thead>
                      <tr>
                        <th>Day</th>
                        <th>Selected Meal</th>
                        <th>Plan</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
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
                          <tr key={day}>
                            <td>{day}</td>
                            <td>
                              <div className="schedule-meal-cell">
                                {mealImage ? (
                                  <img
                                    src={mealImage}
                                    alt={mealName}
                                    className="schedule-meal-image"
                                  />
                                ) : (
                                  <span className="schedule-meal-icon">
                                    <Utensils size={16} />
                                  </span>
                                )}
                                <span>{mealName}</span>
                              </div>
                            </td>
                            <td>{planLabel || "—"}</td>
                            <td>
                              <span className="schedule-status">
                                <Clock3 size={14} />
                                {statusLabel(subscription.status)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="schedule-empty-state">
                  <CalendarDays size={30} />
                  <h3>No Menu Selected</h3>
                  <p>
                    Your meal schedule will appear here after your subscription request is accepted
                    by the administrator.
                  </p>
                  <Link to="/customer/buy-plans">Browse Available Plans</Link>
                </div>
              )}

              <p className="schedule-note">
                Delivery dates and delivery status are shown separately when they become available.
              </p>
            </section>
          </>
        )}
      </section>
    </main>
  );
}
