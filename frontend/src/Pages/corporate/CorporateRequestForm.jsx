import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function CorporateRequestForm({
  plans,
  menus,
  loadingOptions,
  subscriptionType,
  setSubscriptionType,
  planName,
  setPlanName,
  menuId,
  setMenuId,
  duration,
  setDuration,
  headcount,
  setHeadcount,
  deliveryAddress,
  setDeliveryAddress,
  message,
  setMessage,
  error,
  setError,
  submitting,
  handleSubmit,
}) {
  return (
    <section className="corporate-subscription-panel">
      <h2>Subscription Information</h2>

      {loadingOptions ? (
        <p>Loading plans and menus...</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="corporate-subscription-fields">
            <div className="corporate-subscription-field">
              <label htmlFor="subscriptionType">Subscription Type</label>
              <select
                id="subscriptionType"
                value={subscriptionType}
                onChange={(event) => {
                  setSubscriptionType(event.target.value);
                  setPlanName("");
                  setMenuId("");
                  setDuration("");
                  setMessage("");
                  setError("");
                }}
                required
              >
                <option value="predefined">Predefined Plan</option>
                <option value="custom">Customization</option>
              </select>
            </div>

            {subscriptionType === "predefined" && (
              <>
                <div className="corporate-subscription-field">
                  <label htmlFor="planName">Selected Plan</label>
                  <select
                    id="planName"
                    value={planName}
                    onChange={(event) => {
                      setPlanName(event.target.value);
                      setMessage("");
                      setError("");
                    }}
                    required
                  >
                    <option value="">Select a plan</option>
                    {plans.map((plan) => (
                      <option key={plan.id || plan._id} value={plan.name}>
                        {plan.name}
                      </option>
                    ))}
                  </select>
                  {plans.length === 0 && (
                    <small>
                      No active plans are currently available. Please contact the administrator.
                    </small>
                  )}
                </div>

                <div className="corporate-subscription-field">
                  <label htmlFor="menuId">Weekly Menu (optional)</label>
                  <select
                    id="menuId"
                    value={menuId}
                    onChange={(event) => setMenuId(event.target.value)}
                  >
                    <option value="">No menu selected — admin can assign later</option>
                    {menus.map((menu) => (
                      <option key={menu._id} value={menu._id}>
                        {menu.name}
                      </option>
                    ))}
                  </select>
                  <small>
                    Choose the weekday meals the subscription should use. This can be assigned later
                    by the administrator.
                  </small>
                </div>
              </>
            )}

            {subscriptionType === "custom" && (
              <div className="corporate-subscription-field">
                <label>Custom Subscription</label>
                <p>
                  Build your own Monday-to-Friday meal plan on the{" "}
                  <Link to="/corporate/customize">Customization</Link> page.
                </p>
                <Link to="/corporate/customize" className="corporate-subscription-button">
                  Go to Customization <ArrowRight size={16} />
                </Link>
              </div>
            )}

            {subscriptionType === "predefined" && (
              <div className="corporate-subscription-field">
                <label htmlFor="duration">Subscription Duration</label>
                <select
                  id="duration"
                  value={duration}
                  onChange={(event) => {
                    setDuration(event.target.value);
                    setMessage("");
                    setError("");
                  }}
                  required
                >
                  <option value="">Select duration</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            )}

            <div className="corporate-subscription-field">
              <label htmlFor="headcount">Company Headcount</label>
              <input
                id="headcount"
                type="number"
                min="3"
                step="1"
                value={headcount}
                onChange={(event) => setHeadcount(Math.max(3, Number(event.target.value) || 3))}
                required
              />
              <small>Minimum required headcount: 3 people.</small>
            </div>

            <div className="corporate-subscription-field corporate-subscription-field-full">
              <label htmlFor="deliveryAddress">Delivery Address</label>
              <textarea
                id="deliveryAddress"
                rows="3"
                value={deliveryAddress}
                onChange={(event) => setDeliveryAddress(event.target.value)}
                placeholder="House / office number, street, area and city"
                required
              />
            </div>
          </div>

          {message && (
            <p className="corporate-subscription-message" role="status">
              {message}
            </p>
          )}

          {error && (
            <p className="corporate-subscription-message" role="alert">
              {error}
            </p>
          )}

          {subscriptionType === "predefined" && (
            <button
              type="submit"
              className="corporate-subscription-button"
              disabled={submitting || loadingOptions}
            >
              {submitting ? "Submitting..." : "Submit Subscription Request"}
            </button>
          )}
        </form>
      )}
    </section>
  );
}
