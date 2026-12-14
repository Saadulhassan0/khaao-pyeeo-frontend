// React state keeps the public plan catalogue synchronized with Admin changes.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSavedPlans, PLANS_UPDATED_EVENT } from "../../utils/planStore";
import "../../styles/components/plans.css";

export default function PlansPage() {
  const [plans, setPlans] = useState(() => getSavedPlans().filter((plan) => plan.active !== false));

  // Listen for updates so a newly created plan appears without a manual refresh.
  useEffect(() => {
    const refresh = () => setPlans(getSavedPlans().filter((plan) => plan.active !== false));
    window.addEventListener(PLANS_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(PLANS_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return (
    <main className="plans-page">
      <section className="plans-panel">
        <header className="plans-panel-header">Our Plans (Choose a Plan)</header>
        <div className="plans-content">
          <div className="plans-heading"><h1>Our Meal Plans</h1><p>Choose a plan that suits your needs</p></div>
          <div className="plans-grid">
            {plans.map((plan) => (
              <article className="plan-card" key={plan.id}>
                {/* Use the existing plan image as a visual fallback for new plans. */}
                <img className="plan-image" src="/images/basic-plan-food.jpg" alt={plan.name} />
                <h2>{plan.name} Plan</h2>
                <p>{plan.description || plan.features || "Explore this meal plan."}</p>
                <Link className="plan-button" to={`/plans/${plan.id}`}>View Details <span>➜</span></Link>
              </article>
            ))}
            <article className="plan-card">
              <img className="plan-image" src="/images/customize-plan-food.jpg" alt="Customize your plan" />
              <h2>Customize Your Plan</h2>
              <p>Build your own weekly plan as per your choice</p>
              <Link className="plan-button" to="/customize">View Details <span>➜</span></Link>
            </article>
          </div>
          {plans.length === 0 && <p>No active plans are currently available.</p>}
        </div>
      </section>
    </main>
  );
}
