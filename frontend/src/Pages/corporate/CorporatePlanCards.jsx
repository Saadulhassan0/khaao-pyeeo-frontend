import { Link } from "react-router-dom";
import { CalendarDays, Utensils, ArrowRight } from "lucide-react";

export default function CorporatePlanCards({
  menus,
  headcount,
  validHeadcount,
  sortedPlans,
  renderPrice,
}) {
  return (
    <>
      <section className="corporate-buy-section">
        <h2>Predefined Plans</h2>
        <p className="corporate-buy-intro">
          Select a package to view its details and subscription options.
        </p>

        {sortedPlans.length === 0 ? (
          <p>No active plans are currently available.</p>
        ) : (
          <div className="corporate-plan-grid">
            {sortedPlans.map((plan) => (
              <article className="corporate-buy-plan-card" key={plan._id || plan.id}>
                <div className="corporate-buy-plan-icon">
                  <Utensils size={27} />
                </div>

                <h3>{plan.name} Plan</h3>
                <p>{plan.description || plan.features || "Explore this meal plan."}</p>

                <div className="corporate-buy-price">
                  <span>Corporate pricing</span>
                  <strong>Weekly: {renderPrice(plan.name, "weekly")}</strong>
                  <strong>Monthly: {renderPrice(plan.name, "monthly")}</strong>
                </div>

                <Link
                  to={validHeadcount ? `/plans/${plan.id}` : "#"}
                  state={{ headcount: Number(headcount) }}
                  onClick={(event) => {
                    if (!validHeadcount) event.preventDefault();
                  }}
                  className={`corporate-buy-button ${!validHeadcount ? "disabled" : ""}`}
                  aria-disabled={!validHeadcount}
                >
                  View Plan Details <ArrowRight size={17} />
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="corporate-buy-section">
        <h2>Menus Created by Admin</h2>
        <p className="corporate-buy-intro">
          Currently available weekly or monthly menus. Menu selection happens when a subscription
          request is created.
        </p>

        {menus.length === 0 ? (
          <p>No additional menus are currently available.</p>
        ) : (
          <div className="corporate-plan-grid">
            {menus.map((menu) => (
              <article className="corporate-buy-plan-card" key={menu._id}>
                <div className="corporate-buy-plan-icon">
                  <CalendarDays size={27} />
                </div>

                <h3>{menu.name}</h3>
                <p>{menu.description || "Menu"}</p>

                <div className="corporate-buy-price">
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
                      <span key={entry.day} className="corporate-buy-meal-row">
                        {mealImage && (
                          <img
                            src={mealImage}
                            alt={mealName}
                            className="corporate-buy-meal-image"
                          />
                        )}
                        <strong>{entry.day}:</strong> {mealName}
                      </span>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="corporate-custom-plan-card">
        <div>
          <span className="corporate-custom-label">INDEPENDENT SUBSCRIPTION OPTION</span>

          <h2>Customization</h2>
          <h3>Build Your Own Meal Subscription</h3>

          <p>
            Choose meals independently from the predefined packages and create a custom subscription
            for your company.
          </p>

          <strong>Corporate pricing: calculated per request</strong>
        </div>

        <Link
          to={validHeadcount ? "/corporate/customize" : "#"}
          state={{ headcount: Number(headcount) }}
          onClick={(event) => {
            if (!validHeadcount) event.preventDefault();
          }}
          className={`corporate-buy-button ${!validHeadcount ? "disabled" : ""}`}
          aria-disabled={!validHeadcount}
        >
          Build Your Own <ArrowRight size={17} />
        </Link>
      </section>
    </>
  );
}
