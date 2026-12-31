const CART_STORAGE_KEY = "khaaoPyeeoCustomerCart";

export function getCartItems() {
  try {
    const savedCart = sessionStorage.getItem(CART_STORAGE_KEY);
    const parsedCart = savedCart ? JSON.parse(savedCart) : [];

    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch (error) {
    console.error("Unable to read cart:", error);
    return [];
  }
}

export function addCartItem(item) {
  const currentItems = getCartItems();
  const existingItem = currentItems.find((cartItem) => cartItem.id === item.id);

  const updatedItems = existingItem
    ? currentItems.map((cartItem) => (cartItem.id === item.id ? item : cartItem))
    : [...currentItems, item];

  try {
    sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedItems));
    return true;
  } catch (error) {
    console.error("Unable to save cart:", error);
    return false;
  }
}

export function removeCartItem(itemId) {
  const updatedItems = getCartItems().filter((item) => item.id !== itemId);

  try {
    sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedItems));
    return true;
  } catch (error) {
    console.error("Unable to update cart:", error);
    return false;
  }
}

export function clearCart() {
  try {
    sessionStorage.removeItem(CART_STORAGE_KEY);
    return true;
  } catch (error) {
    console.error("Unable to clear cart:", error);
    return false;
  }
}
