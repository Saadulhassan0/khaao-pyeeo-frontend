
// Import React state and routing components.
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Trash2,
  Utensils,
} from "lucide-react";

// Import shared cart storage functions.
import {
  getCartItems,
  removeCartItem,
} from "../../utils/cartStore";
import "../../styles/components/cart.css";

export default function CartPage() {
  // Load the customer's saved cart when this page opens.
  const [cartItems, setCartItems] = useState(() => getCartItems());
  const navigate = useNavigate();

  // Remove a selected weekly or monthly plan option.
  function handleRemoveItem(itemId) {
    const saved = removeCartItem(itemId);

    if (saved) {
      setCartItems(getCartItems());
    } else {
      alert("Unable to remove this item. Please try again.");
    }
  }

  // Calculate the total from the selected plan prices.
  const totalAmount = cartItems.reduce(
    (total, item) => total + Number(item.price || 0),
    0
  );

  // Pass the selected cart items to the delivery details page.
  function handleCheckout() {
    if (cartItems.length === 0) {
      alert("Your cart is empty. Please select a plan first.");
      return;
    }

    navigate("/delivery-details", {
      state: {
        booking: {
          items: cartItems,
          totalAmount,
        },
      },
    });
  }

  return (
    <main className="cart-page">
      {/* Display the cart page heading and navigation. */}
      <header className="cart-header">
        <Link to="/customer" className="cart-back-link">
          <ArrowLeft size={19} />
          <span>Back</span>
        </Link>

        <h1>Your Cart</h1>

        <Utensils className="cart-header-icon" size={38} />
      </header>

      <section className="cart-content">
        {/* Show an empty state when no plan options have been selected. */}
        {cartItems.length === 0 ? (
          <div className="cart-empty">
            <h2>Your cart is empty</h2>
            <Link to="/plans">Browse Our Plans</Link>
          </div>
        ) : (
          <>
            {/* Display every selected plan and its own duration and price. */}
            <div className="cart-item-list">
              {cartItems.map((item) => (
                <article className="cart-item" key={item.id}>
                  <div className="cart-meal-thumbnail">
                    <Utensils size={27} />
                  </div>

                  <div className="cart-item-information">
                    <h2>{item.planName}</h2>
                    <p>{item.menuType}</p>
                    <p>{item.meals}</p>
                    <strong>Amount: {item.price}</strong>
                  </div>

                  {/* Allow the customer to remove this selected option. */}
                  <button
                    type="button"
                    className="cart-remove-button"
                    aria-label={`Remove ${item.menuType} ${item.planName}`}
                    onClick={() => handleRemoveItem(item.id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </article>
              ))}
            </div>

            {/* Show the combined amount of selected options. */}
            <div className="cart-total">
              <span>Total Amount</span>
              <strong>{totalAmount}</strong>
            </div>

            {/* Continue to delivery details with the cart information. */}
            <button
              type="button"
              className="cart-checkout-button"
              onClick={handleCheckout}
            >
              Proceed to Checkout
              <ArrowLeft
                className="cart-checkout-arrow"
                size={18}
              />
            </button>
          </>
        )}
      </section>
    </main>
  );
}
