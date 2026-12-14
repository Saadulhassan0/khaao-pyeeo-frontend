
// Keep selected customer plan options in shared browser storage.

const CART_STORAGE_KEY = "khaaoPyeeoCustomerCart";

// Read the current cart, returning an empty cart if none is saved.
export function getCartItems() {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    const parsedCart = savedCart ? JSON.parse(savedCart) : [];

    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch (error) {
    // Use an empty cart if saved data cannot be read.
    console.error("Unable to read cart:", error);
    return [];
  }
}

// Add a plan option or replace it if that same option is already present.
export function addCartItem(item) {
  const currentItems = getCartItems();
  const existingItem = currentItems.find(
    (cartItem) => cartItem.id === item.id
  );

  const updatedItems = existingItem
    ? currentItems.map((cartItem) =>
        cartItem.id === item.id ? item : cartItem
      )
    : [...currentItems, item];

  try {
    // Save the updated cart for the cart and checkout pages.
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedItems));
    return true;
  } catch (error) {
    console.error("Unable to save cart:", error);
    return false;
  }
}

// Remove one selected plan option from the cart.
export function removeCartItem(itemId) {
  const updatedItems = getCartItems().filter(
    (item) => item.id !== itemId
  );

  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedItems));
    return true;
  } catch (error) {
    console.error("Unable to update cart:", error);
    return false;
  }
}

// Clear the cart after the booking flow is completed.
export function clearCart() {
  try {
    localStorage.removeItem(CART_STORAGE_KEY);
    return true;
  } catch (error) {
    console.error("Unable to clear cart:", error);
    return false;
  }
}
