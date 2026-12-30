import { useInitialLoad } from "../../hooks/useInitialLoad";
import CorporatePlanCards from "./CorporatePlanCards";
import CorporateSidebar from "./CorporateSidebar";
import { useEffect, useMemo, useRef, useState } from "react";

import { Users, RefreshCw } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import "../../styles/layouts/corporate-buy-plans.css";

export default function CorporateBuyPlansPage() {
  const { user } = useAuth();

  const [plans, setPlans] = useState([]);
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [headcount, setHeadcount] = useState(
    Number(user?.corporateProfile?.headcount) >= 3 ? Number(user.corporateProfile.headcount) : 3,
  );

  const [pricing, setPricing] = useState({});
  const [loadingPricing, setLoadingPricing] = useState(false);

  const validHeadcount = Number.isInteger(Number(headcount)) && Number(headcount) >= 3;

  const debounceTimer = useRef(null);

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

  useEffect(() => {
    if (!validHeadcount || plans.length === 0) {
      return;
    }

    let active = true;

    async function loadPricing() {
      setLoadingPricing(true);

      const results = {};

      for (const plan of plans) {
        const entry = { weekly: null, monthly: null };

        for (const duration of ["weekly", "monthly"]) {
          try {
            const result = await apiRequest("/corporate/calculate-price", {
              method: "POST",
              body: JSON.stringify({
                planName: plan.name,
                duration,
                headcount: Number(headcount),
              }),
            });
            entry[duration] = { data: result.data };
          } catch (err) {
            entry[duration] = { error: err.message || "Pricing unavailable" };
          }
        }

        results[plan.name] = entry;
      }

      if (active) {
        setPricing(results);
        setLoadingPricing(false);
      }
    }

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(loadPricing, 300);

    return () => {
      active = false;
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [plans, headcount, validHeadcount]);

  const sortedPlans = useMemo(
    () => [...plans].sort((a, b) => a.name.localeCompare(b.name)),
    [plans],
  );

  function renderPrice(planName, duration) {
    const entry = pricing[planName]?.[duration];

    if (!entry) return loadingPricing ? "…" : "—";
    if (entry.error) return "Price not configured";
    if (!entry.data) return "—";

    const data = entry.data;
    return `${data.finalPrice} PKR${
      data.discountPercentage > 0 ? ` (${data.discountPercentage}% off)` : ""
    }`;
  }

  return (
    <div className="customer-dashboard corporate-dashboard">
      <CorporateSidebar />

      <main className="customer-dashboard-content">
        <header className="corporate-buy-header">
          <div>
            <span>CORPORATE ACCOUNT</span>
            <h1>Buy Plans</h1>
            <p>Choose a meal subscription for your company.</p>
          </div>
          <button
            type="button"
            className="corporate-buy-refresh"
            onClick={loadData}
            disabled={loading}
            aria-label="Refresh plans and menus"
          >
            <RefreshCw size={16} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </header>

        <section className="corporate-headcount-card">
          <div className="corporate-headcount-icon">
            <Users size={25} />
          </div>

          <div className="corporate-headcount-field">
            <label htmlFor="corporate-headcount">Company Headcount</label>
            <input
              id="corporate-headcount"
              type="number"
              min="3"
              step="1"
              value={headcount}
              onChange={(event) => setHeadcount(Math.max(3, Number(event.target.value) || 3))}
            />

            <small>Minimum requirement: 3 people.</small>

            {!validHeadcount && (
              <small className="corporate-headcount-error">
                Please enter a whole number of at least 3.
              </small>
            )}
          </div>
        </section>

        {error && (
          <section className="corporate-buy-section">
            <p role="alert">{error}</p>
          </section>
        )}

        {loading ? (
          <section className="corporate-buy-section">
            <p>Loading plans and menus...</p>
          </section>
        ) : (
          <CorporatePlanCards
            menus={menus}
            headcount={headcount}
            validHeadcount={validHeadcount}
            sortedPlans={sortedPlans}
            renderPrice={renderPrice}
          />
        )}
      </main>
    </div>
  );
}
