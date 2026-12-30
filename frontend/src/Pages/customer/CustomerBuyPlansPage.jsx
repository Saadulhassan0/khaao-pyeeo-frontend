import { useInitialLoad } from "../../hooks/useInitialLoad";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Utensils, Sparkles, CalendarDays, RefreshCw } from "lucide-react";
import CustomerSidebar from "./CustomerSidebar";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/customer.css";
import "../../styles/layouts/customer-buy-plans.css";

export default function CustomerBuyPlansPage() {
  const [plans, setPlans] = useState([]);
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      setError("");
      const [plansResult, menusResult] = await Promise.all([
        apiRequest("/plans"),
        apiRequest("/menus"),
      ]);
      setPlans(Array.isArray(plansResult.plans) ? plansResult.plans : []);
      setMenus(Array.isArray(menusResult.menus) ? menusResult.menus : []);
    } catch (err) {
      setError(err.message || "Unable to load plans and menus.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadData);

  return (
    <main className="customer-dashboard">
      <CustomerSidebar />

      <section className="customer-dashboard-content customer-buy-plans-content">
        <header className="customer-welcome">
          <div>
            <h1>Buy More Plans</h1>
            <p>Explore our meal subscriptions and choose your next plan.</p>
          </div>
          <button
            type="button"
            className="buy-plans-refresh-button"
            onClick={loadData}
            disabled={loading}
            aria-label="Refresh plans and menus"
          >
            <RefreshCw size={16} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </header>

        {error && (
          <section className="buy-plans-section">
            <p className="buy-plans-heading" role="alert">
              {error}
            </p>
          </section>
        )}

        {loading ? (
          <section className="buy-plans-section">
            <p>Loading plans and menus...</p>
          </section>
        ) : (
          <>
            <section className="buy-plans-section">
              <div className="buy-plans-heading">
                <h2>Predefined Meal Plans</h2>
                <p>Choose from our available subscription packages.</p>
              </div>

              {plans.length === 0 ? (
                <p>No active plans are currently available.</p>
              ) : (
                <div className="buy-plans-grid">
                  {plans.map((plan) => (
                    <article className="buy-plan-card" key={plan._id || plan.id}>
                      <img src="/images/basic-plan-food.jpg" alt={`${plan.name} meal plan`} />

                      <div className="buy-plan-information">
                        <h3>{plan.name} Plan</h3>
                        <p>{plan.description || plan.features || "Explore this meal plan."}</p>

                        <Link to={`/plans/${plan.id}`} className="buy-plan-button">
                          View Plan Details
                          <ArrowRight size={17} />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="buy-plans-section">
              <div className="buy-plans-heading">
                <h2>Menus Created by Admin</h2>
                <p>
                  Currently available weekly or monthly menus. Menu selection happens when a
                  subscription is requested.
                </p>
              </div>

              {menus.length === 0 ? (
                <p>No additional menus are currently available.</p>
              ) : (
                <div className="buy-plans-grid">
                  {menus.map((menu) => (
                    <article className="buy-plan-card" key={menu._id}>
                      <div className="buy-plan-information">
                        <CalendarDays size={25} />
                        <h3>{menu.name}</h3>
                        <p>{menu.description || "Menu"}</p>

                        <div className="buy-plan-meals">
                          {(menu.mealSchedule || []).map((entry) => {
                            const meal = entry.meal;
                            const mealName =
                              typeof meal === "object" && meal
                                ? meal.name
                                : typeof meal === "string"
                                  ? meal
                                  : "Meal not assigned";
                            const mealImage = typeof meal === "object" && meal ? meal.image : "";

                            return (
                              <p key={entry.day} className="buy-plan-meal-row">
                                <strong>{entry.day}:</strong>{" "}
                                {mealImage && (
                                  <img
                                    src={mealImage}
                                    alt={mealName}
                                    className="buy-plan-meal-image"
                                  />
                                )}
                                <span>{mealName}</span>
                              </p>
                            );
                          })}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="custom-subscription-card">
              <div className="custom-subscription-icon">
                <Sparkles size={25} />
              </div>

              <div className="custom-subscription-information">
                <h2>Customization</h2>
                <h3>Build Your Own Meal Subscription</h3>
                <p>
                  Choose your own meals from our available menu options and create a subscription
                  that matches your preferences.
                </p>

                <Link to="/customize" className="custom-subscription-button">
                  <Utensils size={17} />
                  Build Your Own
                  <ArrowRight size={17} />
                </Link>
              </div>
            </section>
          </>
        )}
      </section>
    </main>
  );
}
