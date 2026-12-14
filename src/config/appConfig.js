
// Central configuration for the KHAAO PYEEO application.
// Keep shared brand information and business settings here
// so they can be reused across different pages and components.

export const APP_CONFIG = {
  // Brand name displayed throughout the application.
  brandName: "KHAAO PYEEO",

  // Official brand tagline.
  tagline: "Bhook Lagi? Khaao Pyeeo!",

  // Path to the original logo stored inside the public folder.
  logo: "/images/khaao-pyeeo-logo.jpeg",

  // WhatsApp contact number.
  // Keep empty until the official number is provided.
  whatsappNumber: "",

  // Standard meal delivery days are Monday to Friday.
  weeklyMealDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],

  // Total meals included in one standard week.
  mealsPerWeek: 5,

  // Total meals in a standard four-week month.
  mealsPerMonth: 20,

  // Number of weeks used for monthly calculations.
  weeksPerMonth: 4,
};

// Central list of user roles used for login and access control.
// These values help the application identify each account type.
export const USER_ROLES = {
  INDIVIDUAL: "individual",
  CORPORATE: "corporate",
  ADMIN: "admin",
};
