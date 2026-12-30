import { Check } from "lucide-react";

export default function DurationOptions({
  authLoading,
  planData,
  display,
  menus,
  hasValidPrice,
  isPlanAvailable,
  admin,
  handleAddToCart,
}) {
  return (
    <section className="plan-duplicate-grid">
      {menus.map((menu) => {
        const optionDisabled = !isPlanAvailable() || !hasValidPrice(menu.price);

        const buttonDisabled = optionDisabled || authLoading;

        return (
          <article className="plan-duplicate-card" key={menu.id}>
            <h2>{menu.title}</h2>

            <img className="plan-duplicate-image" src={display.image} alt={display.name} />

            <h3>{display.name}</h3>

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
              {planData.description && (
                <li>
                  <Check size={17} />
                  {planData.description}
                </li>
              )}
              {planData.features && (
                <li>
                  <Check size={17} />
                  {planData.features}
                </li>
              )}
              {planData.meals && (
                <li>
                  <Check size={17} />
                  {planData.meals}
                </li>
              )}
            </ul>

            <p className="plan-option-price">
              {hasValidPrice(menu.price) ? `Amount: ${menu.price}` : "Price not set"}
            </p>

            <button
              className="plan-add-button"
              type="button"
              disabled={buttonDisabled}
              onClick={() => handleAddToCart(menu)}
            >
              {authLoading ? "Checking session..." : admin ? "Manage plans" : "Add to Cart"}
            </button>
          </article>
        );
      })}
    </section>
  );
}
