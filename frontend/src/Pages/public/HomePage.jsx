import {apiRequest} from "../../services/apiClient";
import {planKey} from "./planFormat";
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
  const [available,setAvailable] = useState([]);
  const [settings, setSettings] = useState(fallback);

  const [attempt,retry] = useState(0);
  const [failed,setFailed] = useState([]);
  useEffect(() => {
    let active = true;
    const failure = part => {
      if (active) setFailed(old => [...old,part]);
    };
    apiRequest("/plans?summary=1").then(result=>{
      if (active) setAvailable(result.plans);
    }).catch(()=>failure("meal plans"));
    fetchPublicWebsiteSettings(true).then(data=>{
      if (!active) return;
      document.title = data.websiteTitle || APP_CONFIG.brandName;
      setSettings({ ...fallback, ...data });
    }).catch(()=>failure("business details"));
    return () => { active = false; };
  }, [attempt]);

  const phoneHref = settings.phone ? `tel:${settings.phone.replace(/[^+\d]/g, "")}` : "";

  const emailHref = settings.email ? `mailto:${settings.email}` : "";

  const digits = whatsappDigits(settings.whatsapp);
  const whatsappHref = digits ? "https://wa.me/" + digits : "";

  const brand = settings.brandName || settings.businessName || APP_CONFIG.brandName;

  const cards = customize(plans,"plan",settings.landing);
  const published = available.map(plan=>{
    const i = plans.findIndex(p=>p.link==="/plans/"+planKey(plan.id));
    const source = cards[i];
    return {
      name: settings.landing?.["plan"+i+"name"] || plan.name+" Plan",
      description: settings.landing?.["plan"+i+"description"] || plan.description || source?.description,
      image: plan.cover || source?.image || "/images/basic-plan-food.jpg",
      link: source?.link && source.link !== plans[i]?.link ? source.link : "/plans/"+plan.id, button: source?.button || "View menu",
    };
  });
  return (
    <HomeSections
      loadError={failed.join(" and ")}
      retry={()=>{setFailed([]);retry(n=>n+1);}}
      plans={[...published, cards[3]]}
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
