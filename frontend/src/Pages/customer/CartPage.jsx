import {PlanMenu} from "../public/PlanMenu";
import {useAuth} from "../../context/useAuth";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Trash2, Utensils } from "lucide-react";
import { getCartItems, removeCartItem } from "../../utils/cartStore";
import "../../styles/components/cart.css";

export default function CartPage() {
  const [cartItems, setCartItems] = useState(() => getCartItems());
  const navigate = useNavigate();
  const corporate = useAuth().user?.accountType==="corporate";

  function handleRemoveItem(itemId) {
    const saved = removeCartItem(itemId);

    if (saved) {
      setCartItems(getCartItems());
    } else {
      alert("Unable to remove this item. Please try again.");
    }
  }

  const totalAmount = cartItems.reduce((total, item) => total + Number(item.price || 0), 0);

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
      <header className="cart-header">
        <Link to={corporate?"/corporate":"/customer"} className="cart-back-link">
          <ArrowLeft size={19} />
          <span>Back</span>
        </Link>

        <h1>Your Cart</h1>

        <Utensils className="cart-header-icon" size={38} />
      </header>

      <section className="cart-content">
        {cartItems.length === 0 ? (
          <div className="cart-empty">
            <h2>Your cart is empty</h2>
            <Link to="/plans">Browse Our Plans</Link>
          </div>
        ) : (
          <>
            <div className="cart-item-list">
              {cartItems.map((item) => (
                <article className="cart-item" key={item.id}>
                  <div className="cart-meal-thumbnail">
                    <Utensils size={27} />
                  </div>

                  <div className="cart-item-information">
                    <h2>{item.planName}</h2>
                    <p>{item.menuType}</p>
                    <p>{item.meals} · {item.quantity || 1} person(s)</p>
                    {item.schedule && <details><summary>View menu</summary>
                      <PlanMenu rows={item.schedule} monthly={item.duration==="monthly"}/>
                    </details>}
                    <strong>Amount: {item.price}</strong>
                  </div>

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

            <div className="cart-total">
              <span>Total Amount</span>
              <strong>{totalAmount}</strong>
            </div>

            <button type="button" className="cart-checkout-button" onClick={handleCheckout}>
              Proceed to Checkout
              <ArrowLeft className="cart-checkout-arrow" size={18} />
            </button>
          </>
        )}
      </section>
    </main>
  );
}
