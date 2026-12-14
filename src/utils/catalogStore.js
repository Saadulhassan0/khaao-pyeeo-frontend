
const CATEGORY_KEY = "khaaoPyeeoFoodCategories";
const FOOD_ITEM_KEY = "khaaoPyeeoFoodItems";
export const CATALOG_UPDATED_EVENT = "khaaoPyeeoCatalogUpdated";

// Read saved catalog data safely from browser storage.
function readCollection(key) {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Save a collection and notify other frontend pages.
function writeCollection(key, records) {
  localStorage.setItem(key, JSON.stringify(records));
  window.dispatchEvent(new Event(CATALOG_UPDATED_EVENT));
}

// Expose category collection functions.
export function getCategories() {
  return readCollection(CATEGORY_KEY);
}

export function saveCategories(categories) {
  writeCollection(CATEGORY_KEY, categories);
}

// Expose food item collection functions.
export function getFoodItems() {
  return readCollection(FOOD_ITEM_KEY);
}

export function saveFoodItems(items) {
  writeCollection(FOOD_ITEM_KEY, items);
}
