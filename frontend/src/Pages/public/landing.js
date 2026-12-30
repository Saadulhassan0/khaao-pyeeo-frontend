import { ClipboardList, Utensils, Bike, Soup, Users, CalendarDays, Truck } from "lucide-react";
import { APP_CONFIG } from "../../config/appConfig";
export const plans = [
  {
    name: "Basic Plan",
    description: "Essential meal subscription",
    image: "/images/chicken-biryani.jpg",
    link: "/plans/basic",
    button: "Select Your Plan",
  },
  {
    name: "Standard Plan",
    description: "Popular meal subscription",
    image: "/images/chicken-karahi.jpg",
    link: "/plans/standard",
    button: "Select Your Plan",
  },
  {
    name: "Premium Plan",
    description: "Complete meal subscription",
    image: "/images/daal-chawal.jpg",
    link: "/plans/premium",
    button: "Select Your Plan",
  },
  {
    name: "Customize Plan",
    description: "Build your own weekly meal selection",
    image: "/images/mix-sabzi.jpg",
    link: "/customize",
    button: "Customize Now",
  },
];

export const steps = [
  {
    title: "Choose a Plan",
    description: "Select a meal plan that suits your needs.",
    Icon: ClipboardList,
  },
  {
    title: "Select Your Meals",
    description: "Choose from a variety of homemade dishes.",
    Icon: Utensils,
  },
  {
    title: "Receive Your Food",
    description: "Get your selected meals delivered to you.",
    Icon: Bike,
  },
];

export const benefits = [
  {
    title: "Traditional",
    detail: "Pakistani meal choices",
    Icon: Soup,
  },
  {
    title: "Options for",
    detail: "Individuals and offices",
    Icon: Users,
  },
  {
    title: "Flexible",
    detail: "Meal plan selection",
    Icon: CalendarDays,
  },
  {
    title: "Convenient",
    detail: "Meal request process",
    Icon: Truck,
  },
];

export const assets = { logo: APP_CONFIG.logo, hero: "/images/chicken-biryani.jpg" };
export const labels = {
  home: "Home",
  menu: "Menu",
  planNav: "Plans",
  about: "About Us",
  contact: "Contact",
  login: "Login",
  start: "Get Started",
  startlink: "/register",
  aboutTitle: "About Us",
  contactTitle: "Contact Us",
  chat: "WhatsApp",
  rights: "All Rights Reserved.",
  credit: "Made with ♥ for the love of homemade food.",
};
export function customize(rows, key, values) {
  return rows.map((row, i) =>
    Object.fromEntries(Object.entries(row).map(([k, v]) => [k, values?.[key + i + k] ?? v])),
  );
}

export function whatsappDigits(number) {
  const raw = String(number || "").trim();
  if (!/^\+?[\d\s()-]+$/.test(raw)) return "";
  const digits = raw.replace(/\D/g, "").replace(/^00/, "").replace(/^0?(3\d{9})$/, "92$1");
  return /^[1-9]\d{6,14}$/.test(digits) ? digits : "";
}
