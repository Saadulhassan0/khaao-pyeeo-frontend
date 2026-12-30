import DurationOptions from "./DurationOptions";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { ArrowLeft } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import { addCartItem } from "../../utils/cartStore";
import "../../styles/components/plan-details.css";

const planImages = {
  basic: "/images/basic-plan-food.jpg",
  standard: "/images/standard-plan-food.jpg",
  premium: "/images/premium-plan-food.jpg",
};

export default function PlanDetailPage({ planType = "basic" }) {
  const navigate = useNavigate();

  const { user, loading: authLoading } = useAuth();

  const [planData, setPlanData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadPlan() {
      try {
        setLoading(true);
        setError("");

        const result = await apiRequest("/plans");
        const plans = Array.isArray(result.plans) ? result.plans : [];
        const selectedPlan = plans.find((item) => item.id === planType);

        if (mounted) setPlanData(selectedPlan || null);
      } catch (err) {
        if (mounted) setError(err.message || "Unable to load this plan.");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadPlan();

    return () => {
      mounted = false;
    };
  }, [planType]);

  const display = {
    name: planData ? `${planData.name} Plan` : "Plan Not Available",
    image: planImages[planType] || "/images/basic-plan-food.jpg",
    feature: planData?.features || "Plan features configured by Admin",
  };

  const menus = [
    {
      id: "weekly",
      title: "Weekly Menu",
      meals: "5 Meals a Week",
      price: planData?.weeklyPrice ?? "",
    },
    {
      id: "monthly",
      title: "Monthly Menu",
      meals: "20 Meals a Month",
      price: planData?.monthlyPrice ?? "",
    },
  ];

  function hasValidPrice(price) {
    return (
      price !== "" &&
      price !== null &&
      price !== undefined &&
      Number.isFinite(Number(price)) &&
      Number(price) >= 0
    );
  }

  function isPlanAvailable() {
    return Boolean(planData) && planData.active !== false;
  }

  function handleAddToCart(menu) {
    if (user?.role === "admin") {
      navigate("/admin/plans");
      return;
    }
    if (!user) {
      navigate("/login", {
        state: { from: { pathname: `/plans/${planType}` } },
      });
      return;
    }

    setMessage("");

    if (!isPlanAvailable()) {
      setMessage("This plan is currently unavailable.");
      return;
    }

    if (!hasValidPrice(menu.price)) {
      setMessage(`${menu.title} price has not been set by the admin yet.`);
      return;
    }

    const cartItem = {
      id: `${planType}-${menu.id}`,
      planId: planType,
      planName: display.name,
      menuType: menu.title,
      duration: menu.id,
      meals: menu.meals,
      description: planData.description || "",
      features: planData.features || "",
      includedMeals: planData.meals || "",
      price: Number(menu.price),
      quantity: 1,
    };

    const saved = addCartItem(cartItem);

    if (!saved) {
      setMessage("Unable to add this option. Please try again.");
      return;
    }

    navigate("/cart");
  }

  if (loading) {
    return (
      <main className="plan-detail-page">
        <p>Loading plan details...</p>
      </main>
    );
  }

  if (error || !planData) {
    return (
      <main className="plan-detail-page">
        <h1>Plan Not Available</h1>
        <p>{error || "This plan may have been removed or is currently inactive."}</p>
        <button type="button" onClick={() => navigate("/plans")}>
          Back to Plans
        </button>
      </main>
    );
  }

  return (
    <main className="plan-detail-page">
      <header className="plan-screen-header">
        <span
          className="plan-back-arrow"
          role="button"
          tabIndex={0}
          aria-label="Go back to previous page"
          onClick={() => navigate(window.history.state?.idx ? -1 : "/plans")}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              navigate(window.history.state?.idx ? -1 : "/plans");
            }
          }}
        >
          <ArrowLeft size={20} />
        </span>
        <h1>{display.name}</h1>
      </header>

      <DurationOptions
        authLoading={authLoading}
        planData={planData}
        display={display}
        menus={menus}
        hasValidPrice={hasValidPrice}
        isPlanAvailable={isPlanAvailable}
        admin={user?.role === "admin"}
        handleAddToCart={handleAddToCart}
      />

      {message && (
        <p className="plan-feedback-message" role="status">
          {message}
        </p>
      )}
    </main>
  );
}
