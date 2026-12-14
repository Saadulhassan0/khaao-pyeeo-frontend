
import { useEffect, useState } from "react";
import { Utensils } from "lucide-react";
import {
  getFoodItems,
  CATALOG_UPDATED_EVENT,
} from "../../utils/catalogStore";

// Find the Admin food item using its meal name.
function findFoodItem(mealName) {
  const normalizedName = String(mealName || "")
    .trim()
    .toLowerCase();

  if (!normalizedName) return null;

  return (
    getFoodItems().find(
      (item) =>
        String(item.name || "").trim().toLowerCase() === normalizedName
    ) || null
  );
}

// Display the meal name and its saved food photo.
export default function CorporateMealDisplay({ day, meal }) {
  const [foodItem, setFoodItem] = useState(() =>
    findFoodItem(meal)
  );

  // Refresh the displayed photo when Admin updates the food catalog.
  useEffect(() => {
    function refreshFoodItem() {
      setFoodItem(findFoodItem(meal));
    }

    window.addEventListener(CATALOG_UPDATED_EVENT, refreshFoodItem);
    window.addEventListener("storage", refreshFoodItem);

    return () => {
      window.removeEventListener(CATALOG_UPDATED_EVENT, refreshFoodItem);
      window.removeEventListener("storage", refreshFoodItem);
    };
  }, [meal]);

  // Prefer the uploaded preview; use the saved image path as a fallback.
  const photoSource = foodItem?.imagePreview || foodItem?.image || "";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "14px",
        width: "100%",
      }}
    >
      {photoSource ? (
        <img
          src={photoSource}
          alt={foodItem?.name || meal}
          style={{
            width: "76px",
            height: "76px",
            objectFit: "cover",
            borderRadius: "10px",
            flexShrink: 0,
          }}
        />
      ) : (
        <div
          aria-label="Food photo unavailable"
          style={{
            width: "76px",
            height: "76px",
            borderRadius: "10px",
            background: "#f1f1f1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Utensils size={24} />
        </div>
      )}

      <div>
        {day && <strong>{day}</strong>}
        <p style={{ margin: "5px 0" }}>
          {meal || "Meal not assigned"}
        </p>

        {!photoSource && meal && (
          <small style={{ color: "#b45309" }}>
            Photo not found. Check the food item name.
          </small>
        )}
      </div>
    </div>
  );
}
