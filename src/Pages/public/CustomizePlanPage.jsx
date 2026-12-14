
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import "../../styles/components/plan-details.css";
import "../../styles/components/customize.css";

// Keep the weekly schedule to five weekdays.
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export default function CustomizePlanPage() {
  const navigate = useNavigate();

  // Store the meal entered for each weekday.
  const [meals, setMeals] = useState({
    Monday: "",
    Tuesday: "",
    Wednesday: "",
    Thursday: "",
    Friday: "",
  });

  // Update the meal for the selected weekday.
  function updateMeal(day, value) {
    setMeals((previous) => ({
      ...previous,
      [day]: value,
    }));
  }

  // Check that all five weekday meals have been entered.
  function handleAddToCart() {
    const missingMeal = days.some((day) => !meals[day].trim());

    if (missingMeal) {
      alert("Please enter a meal for all five days.");
      return;
    }

    alert("Your five-day custom plan has been prepared.");
  }

  return (
    <main className="plan-detail-page">
      <section className="plan-detail-panel customize-panel">
        <header className="plan-detail-header">
          {/* Keep the original arrow link appearance and navigate backward. */}
          <Link
            to="/plans"
            onClick={(event) => {
              event.preventDefault();

              if (window.history.state?.idx > 0) {
                navigate(-1);
              } else {
                navigate("/plans");
              }
            }}
            aria-label="Back to previous screen"
          >
            <ArrowLeft size={20} />
          </Link>

          <span>Customize Your Weekly Plan</span>
        </header>

        <div className="customize-content">
          <h1>Customize Your Weekly Plan</h1>
          <p>Enter your favourite meals for each day.</p>

          <div className="customize-layout">
            <div className="customize-fields">
              {days.map((day) => (
                <label className="customize-day" key={day}>
                  <span>{day}</span>
                  <input
                    type="text"
                    value={meals[day]}
                    onChange={(event) =>
                      updateMeal(day, event.target.value)
                    }
                    placeholder={`Enter ${day}'s meal`}
                  />
                </label>
              ))}
            </div>

            <img
              className="customize-image"
              src="/images/customize-plan-food.jpg"
              alt="Custom meal"
            />
          </div>

          {/* Keep the existing Add to Cart button and validation. */}
          <button
            className="plan-add-button"
            type="button"
            onClick={handleAddToCart}
          >
            Add to Cart
          </button>
        </div>
      </section>
    </main>
  );
}
