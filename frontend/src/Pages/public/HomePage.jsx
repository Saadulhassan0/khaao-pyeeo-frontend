import HomeSections from "./HomeSections";
import { useEffect, useState } from "react";
import { plans, steps, benefits, customize, whatsappDigits } from "./landing";
import { APP_CONFIG } from "../../config/appConfig";
import { fetchPublicWebsiteSettings } from "../../services/websiteSettingsService";
import "../../styles/components/homepage.css";
import "../../styles/components/homepage-sections.css";

const fallback = {
  brandName: APP_CONFIG.brandName,
  businessName: "",
  tagline: APP_CONFIG.tagline,
  aboutContent:
    "KHAAO PYEEO brings traditional Pakistani homemade meal subscriptions to individuals, students and offices.",
  homeContent: "",
  heroTitle: "Delicious Homemade Food Delivered to You",
  heroDescription: "Homemade meal subscriptions for offices, students and teams.",
  plansHeading: "Explore Our Meal Plans",
  plansDescription: "Choose the subscription that suits your needs.",
  howHeading: "How It Works",
  benefitsHeading: "Why Choose KHAAO PYEEO?",
  footerSections: [],
  socialLinks: [],
  footerClosing: "Good Food. Homemade Feel. Happy Meals.",
  primaryColor: "#843f23",
  secondaryColor: "#fff4e7",
};

export default function HomePage() {
  const [settings, setSettings] = useState(fallback);

  useEffect(() => {
    fetchPublicWebsiteSettings(true)
      .then((data) => {
        document.title = data.websiteTitle || APP_CONFIG.brandName;
        setSettings({ ...fallback, ...data });
      })
      .catch(() => {});
  }, []);

  const phoneHref = settings.phone ? `tel:${settings.phone.replace(/[^+\d]/g, "")}` : "";

  const emailHref = settings.email ? `mailto:${settings.email}` : "";

  const digits = whatsappDigits(settings.whatsapp);
  const whatsappHref = digits ? "https://wa.me/" + digits : "";

  const brand = settings.brandName || settings.businessName || APP_CONFIG.brandName;

  return (
    <HomeSections
      plans={customize(plans, "plan", settings.landing)}
      steps={customize(steps, "step", settings.landing)}
      benefits={customize(benefits, "benefit", settings.landing)}
      settings={settings}
      phoneHref={phoneHref}
      emailHref={emailHref}
      whatsappHref={whatsappHref}
      brand={brand}
    />
  );
}
