
// Import React state for displaying feedback messages.
import { useEffect, useState } from "react";

// Import navigation for returning to the previous page and opening the cart.
import { useNavigate } from "react-router-dom";

// Import icons used in the plan cards.
import { ArrowLeft, Check } from "lucide-react";

// Import shared plan and cart storage functions.
import { getSavedPlans, PLANS_UPDATED_EVENT } from "../../utils/planStore";
import { addCartItem } from "../../utils/cartStore";

// Import the existing plan details stylesheet.
import "../../styles/components/plan-details.css";

// Reuse existing artwork for the original plans; custom plans use the Basic image as fallback.
const planImages = {
  basic: "/images/basic-plan-food.jpg",
  standard: "/images/standard-plan-food.jpg",
  premium: "/images/premium-plan-food.jpg",
};

export default function PlanDetailPage({ planType = "basic" }) {
  // Keep the selected plan synchronized with the shared Admin catalogue.
  const [savedPlans, setSavedPlans] = useState(() => getSavedPlans());
  useEffect(() => {
    const refresh = () => setSavedPlans(getSavedPlans());
    window.addEventListener(PLANS_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(PLANS_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  const planData = savedPlans.find((item) => item.id === planType);
  const display = {
    name: planData ? `${planData.name} Plan` : "Plan Not Available",
    image: planImages[planType] || planImages.basic,
    feature: planData?.features || "Plan features configured by Admin",
  };

  // Initialize page navigation.
  const navigate = useNavigate();

  // Store success and validation messages.
  const [message, setMessage] = useState("");

  // Define the weekly and monthly purchasing options.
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

  // Check whether a menu option has a valid price.
  function hasValidPrice(price) {
    return (
      price !== "" &&
      price !== null &&
      price !== undefined &&
      Number.isFinite(Number(price)) &&
      Number(price) >= 0
    );
  }

  // Check whether the selected plan can currently be purchased.
  function isPlanAvailable() {
    return Boolean(planData) && planData.active !== false;
  }

  // Add the selected weekly or monthly option to the cart.
  function handleAddToCart(menu) {
    // Clear any previous feedback message.
    setMessage("");

    // Stop if the plan does not exist or is explicitly inactive.
    if (!isPlanAvailable()) {
      setMessage("This plan is currently unavailable.");
      return;
    }

    // Stop if the admin has not configured a valid price.
    if (!hasValidPrice(menu.price)) {
      setMessage(
        `${menu.title} price has not been set by the admin yet.`
      );
      return;
    }

    // Prepare the selected plan option for cart storage.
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

    // Save the selected option using the shared cart function.
    const saved = addCartItem(cartItem);

    // Display an error if the cart could not save the item.
    if (!saved) {
      setMessage("Unable to add this option. Please try again.");
      return;
    }

    // Navigate to the cart after successfully saving the item.
    navigate("/cart");
  }

  if (!planData) {
    return <main className="plan-detail-page"><h1>Plan Not Available</h1><p>This plan may have been removed or is inactive.</p><button type="button" onClick={() => navigate("/plans")}>Back to Plans</button></main>;
  }

  return (
    <main className="plan-detail-page">
      {/* Display the plan heading and previous-page navigation. */}
      <header className="plan-screen-header">
        <span
          className="plan-back-arrow"
          role="button"
          tabIndex={0}
          aria-label="Go back to previous page"
          onClick={() => navigate(-1)}
          onKeyDown={(event) => {
            // Support keyboard navigation for the back arrow.
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              navigate(-1);
            }
          }}
        >
          <ArrowLeft size={20} />
        </span>

        <h1>{display.name}</h1>
      </header>

      {/* Display separate weekly and monthly purchasing cards. */}
      <section className="plan-duplicate-grid">
        {menus.map((menu) => {
          // Determine whether this particular option can be purchased.
          const optionDisabled =
            !isPlanAvailable() || !hasValidPrice(menu.price);

          return (
            <article className="plan-duplicate-card" key={menu.id}>
              {/* Display the menu duration heading. */}
              <h2>{menu.title}</h2>

              {/* Display the selected plan image. */}
              <img
                className="plan-duplicate-image"
                src={display.image}
                alt={display.name}
              />

              {/* Display the plan name. */}
              <h3>{display.name}</h3>

              {/* Display meal frequency and plan features. */}
              <ul className="plan-feature-list">
                <li>
                  <Check size={17} />
                  {planData.meals || menu.meals}
                </li>

                <li>
                  <Check size={17} />
                  {display.feature}
                </li>

                <li>
                  <Check size={17} />
                  Home Delivery
                </li>

                {/* Show the description configured by the admin. */}
                {planData?.description && (
                  <li>
                    <Check size={17} />
                    {planData.description}
                  </li>
                )}

                {/* Show the features configured by the admin. */}
                {planData?.features && (
                  <li>
                    <Check size={17} />
                    {planData.features}
                  </li>
                )}

                {/* Show the included meals configured by the admin. */}
                {planData?.meals && (
                  <li>
                    <Check size={17} />
                    {planData.meals}
                  </li>
                )}
              </ul>

              {/* Display the weekly or monthly admin-configured price. */}
              <p className="plan-option-price">
                {hasValidPrice(menu.price)
                  ? `Amount: ${menu.price}`
                  : "Price not set"}
              </p>

              {/* Add this exact plan option to the cart. */}
              <button
                className="plan-add-button"
                type="button"
                disabled={optionDisabled}
                onClick={() => handleAddToCart(menu)}
              >
                Add to Cart
              </button>
            </article>
          );
        })}
      </section>

      {/* Display availability and cart validation messages. */}
      {message && (
        <p className="plan-feedback-message" role="status">
          {message}
        </p>
      )}
    </main>
  );
}
