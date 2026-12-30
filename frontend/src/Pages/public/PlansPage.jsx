import { useAuth } from "../../context/useAuth";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/apiClient";
import "../../styles/components/plans.css";

export default function PlansPage() {
  const admin = useAuth().user?.role === "admin";
  const [plans, setPlans] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadPlans() {
      try {
        setLoading(true);

        setError("");

        const result = await apiRequest("/plans");

        if (mounted) {
          setPlans(Array.isArray(result.plans) ? result.plans : []);
        }
      } catch (err) {
        if (mounted) {
          setError(err.message || "Unable to load plans.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadPlans();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <main className="plans-page">
      <section className="plans-panel">
        <header className="plans-panel-header">Our Plans (Choose a Plan)</header>

        <div className="plans-content">
          <div className="plans-heading">
            <h1>Our Meal Plans</h1>
            <p>Choose a plan that suits your needs</p>
          </div>

          {loading && <p>Loading meal plans...</p>}

          {error && <p role="alert">{error}</p>}

          {!loading && !error && (
            <div className="plans-grid">
              {plans.map((plan) => (
                <article className="plan-card" key={plan._id || plan.id}>
                  <img className="plan-image" src="/images/basic-plan-food.jpg" alt={plan.name} />

                  <h2>{plan.name} Plan</h2>

                  <p>{plan.description || plan.features || "Explore this meal plan."}</p>

                  <Link className="plan-button" to={`/plans/${plan.id}`}>
                    View Details <span>→</span>
                  </Link>
                </article>
              ))}

              <article className="plan-card">
                <img
                  className="plan-image"
                  src="/images/customize-plan-food.jpg"
                  alt="Customize your plan"
                />

                <h2>Customize Your Plan</h2>

                <p>Build your own weekly plan as per your choice</p>

                <Link className="plan-button" to={admin ? "/admin/customization" : "/customize"}>
                  {admin ? "Manage requests" : "View Details"} <span>→</span>
                </Link>
              </article>
            </div>
          )}

          {!loading && !error && plans.length === 0 && (
            <p>No active plans are currently available.</p>
          )}
        </div>
      </section>
    </main>
  );
}
