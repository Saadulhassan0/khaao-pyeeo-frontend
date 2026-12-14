
// Shared frontend storage for Admin-created menus and profile selections.
const MENUS_STORAGE_KEY = "khaaoPyeeoMenus";
const CUSTOMER_MENU_KEY = "khaaoPyeeoSelectedCustomerMenu";
const CORPORATE_MENU_KEY = "khaaoPyeeoSelectedCorporateMenu";

export const MENUS_UPDATED_EVENT = "khaaoPyeeoMenusUpdated";
export const MENU_SELECTION_UPDATED_EVENT = "khaaoPyeeoMenuSelectionUpdated";

// Read saved menus safely from localStorage.
export function getMenus() {
  try {
    const savedMenus = localStorage.getItem(MENUS_STORAGE_KEY);
    return savedMenus ? JSON.parse(savedMenus) : [];
  } catch (error) {
    console.error("Unable to read saved menus:", error);
    return [];
  }
}

// Save menus and notify other pages in the same browser tab.
export function saveMenus(menus) {
  try {
    localStorage.setItem(MENUS_STORAGE_KEY, JSON.stringify(menus));
    window.dispatchEvent(new Event(MENUS_UPDATED_EVENT));
    return true;
  } catch (error) {
    console.error("Unable to save menus:", error);
    return false;
  }
}

// Return the correct selection key for each profile.
function getSelectionKey(profile) {
  return profile === "corporate" ? CORPORATE_MENU_KEY : CUSTOMER_MENU_KEY;
}

// Save a menu selection separately for Customer or Corporate.
export function saveSelectedMenu(profile, menuId) {
  try {
    localStorage.setItem(getSelectionKey(profile), menuId);
    window.dispatchEvent(
      new CustomEvent(MENU_SELECTION_UPDATED_EVENT, {
        detail: { profile, menuId },
      })
    );
    return true;
  } catch (error) {
    console.error("Unable to save selected menu:", error);
    return false;
  }
}

// Retrieve the selected menu only if it is still active.
export function getSelectedMenu(profile) {
  try {
    const selectedId = localStorage.getItem(getSelectionKey(profile));
    if (!selectedId) return null;

    return (
      getMenus().find(
        (menu) => menu.id === selectedId && menu.active === true
      ) || null
    );
  } catch (error) {
    console.error("Unable to read selected menu:", error);
    return null;
  }
}
