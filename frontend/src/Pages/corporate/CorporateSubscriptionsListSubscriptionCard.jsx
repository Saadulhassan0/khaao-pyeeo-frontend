import { CalendarDays, Clock } from "lucide-react";

export default function CorporateSubscriptionsListSubscriptionCard({
  formatDate,
  subscription,
  label,
  mealSchedule,
}) {
  return (
    <section className="customer-subscription-card">
      <div className="customer-subscription-heading">
        <div>
          <span className="customer-subscription-label">SUBSCRIPTION</span>

          <h2>
            {subscription.subscriptionType === "custom"
              ? "Custom Subscription"
              : subscription.planName || "Selected Plan"}
          </h2>

          <p>{subscription.subscriptionType === "custom" ? "Custom" : "Predefined"}</p>

          <small>Booking Reference: {subscription.bookingReference || "Not provided"}</small>
        </div>

        <span className="customer-subscription-status">
          <Clock size={15} />
          {label}
        </span>
      </div>

      <div className="customer-subscription-meals">
        <CalendarDays size={22} />
        <div>
          <strong>{subscription.duration || "Duration to be confirmed"}</strong>
          <p>
            Monday to Friday
            {subscription.headcount ? ` · ${subscription.headcount} people` : ""}
          </p>
        </div>
      </div>

      {mealSchedule.length > 0 && (
        <ul className="customer-subscription-meals-list">
          {mealSchedule.map((entry) => (
            <li key={entry.day}>
              <strong>{entry.day}:</strong>{" "}
              {entry.meal?.name || (typeof entry.meal === "string" ? entry.meal : "—")}
            </li>
          ))}
        </ul>
      )}

      <div className="customer-subscription-details">
        <article>
          <span>Duration</span>
          <strong>{subscription.duration || "Not provided"}</strong>
        </article>

        <article>
          <span>Start Date</span>
          <strong>{formatDate(subscription.startDate)}</strong>
        </article>

        <article>
          <span>End Date</span>
          <strong>{formatDate(subscription.endDate)}</strong>
        </article>

        <article>
          <span>Price</span>
          <strong>{subscription.price == null ? "To be confirmed" : subscription.price}</strong>
        </article>
      </div>
    </section>
  );
}
