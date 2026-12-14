
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Utensils,
  Bike,
  Soup,
  Users,
  CalendarDays,
  Truck,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { APP_CONFIG } from "../../config/appConfig";
import "../../styles/components/homepage.css";
import "../../styles/components/homepage-sections.css";

// Four subscription options shown on the landing page.
const plans = [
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

// Three simple steps explaining the customer journey.
const steps = [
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

// Main benefits displayed in a horizontal feature strip.
const benefits = [
  { title: "Traditional", detail: "Pakistani meal choices", Icon: Soup },
  { title: "Options for", detail: "Individuals and offices", Icon: Users },
  { title: "Flexible", detail: "Meal plan selection", Icon: CalendarDays },
  { title: "Convenient", detail: "Meal request process", Icon: Truck },
];

export default function HomePage() {
  return (
    <main className="home-page" id="home">
      {/* Header with the original logo and main navigation. */}
      <header className="home-navbar">
        <Link to="/" className="home-brand">
          <img src={APP_CONFIG.logo} alt="KHAAO PYEEO Logo" />
          <span>{APP_CONFIG.brandName}</span>
          <span className="brand-tagline">{APP_CONFIG.tagline}</span>
        </Link>

        <nav className="home-nav-links">
          <a href="#home">Home</a>
          <Link to="/menu">Menu</Link>
          <a href="#plans">Plans</a>
          <a href="#about">About Us</a>
          <a href="#contact">Contact</a>
        </nav>

        <Link to="/login" className="nav-login">Login</Link>
      </header>

      {/* Hero banner with the main food photograph. */}
      <section className="home-hero">
        <div className="hero-content">
          <h1>
            Delicious
            <span>Homemade Food</span>
            Delivered to You
          </h1>
          <p>
            Homemade meal subscriptions for offices, students and teams.
          </p>
          <Link to="/register" className="primary-button">
            Get Started <span>→</span>
          </Link>
        </div>

        <div className="hero-image">
          <img
            src="/images/chicken-biryani.jpg"
            alt="Traditional Pakistani chicken biryani"
          />
        </div>
      </section>

      {/* Four meal subscription cards. */}
      <section className="home-plans" id="plans">
        <div className="section-heading">
          <h2>Explore Our Meal Plans</h2>
          <p>Choose the subscription that suits your needs.</p>
        </div>

        <div className="plan-card-grid">
          {plans.map((plan) => (
            <article className="home-plan-card" key={plan.name}>
              <img src={plan.image} alt={plan.name} />
              <div className="plan-card-content">
                <h3>{plan.name}</h3>
                <p>{plan.description}</p>
                <Link to={plan.link} className="plan-button">
                  {plan.button} →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Three-step explanation of how the service works. */}
      <section className="how-section">
        <h2 className="section-title">How It Works</h2>
        <div className="steps-grid">
          {steps.map(({ title, description, Icon }, index) => (
            <div className="step-item" key={title}>
              <div className="step-icon"><Icon size={34} /></div>
              <div className="step-copy">
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              {index < 2 && <span className="step-arrow">→</span>}
            </div>
          ))}
        </div>
      </section>

      {/* Highlights the main service benefits. */}
      <section className="why-section">
        <h2 className="section-title">Why Choose KHAAO PYEEO?</h2>
        <div className="benefits-grid">
          {benefits.map(({ title, detail, Icon }) => (
            <div className="benefit-item" key={title}>
              <Icon size={38} />
              <p><strong>{title}</strong><span>{detail}</span></p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer: About and Contact above the centred brand identity. */}
      <footer className="home-footer">
        <div className="footer-information">
          <section id="about" className="footer-column">
            <h2>About Us</h2>
            <p>
              {APP_CONFIG.brandName} brings traditional Pakistani
              homemade meal subscriptions to individuals, students
              and offices.
            </p>
          </section>

          <section id="contact" className="footer-column">
            <h2>Contact Us</h2>
            <p><Mail size={16} /> Email: Contact details coming soon</p>
            <p><Phone size={16} /> Phone: Contact details coming soon</p>
            <p><MapPin size={16} /> Location: To be announced</p>
          </section>
        </div>

        <div className="footer-brand-area">
          <img src={APP_CONFIG.logo} alt="KHAAO PYEEO Logo" />
          <h2>{APP_CONFIG.brandName}</h2>
          <p>{APP_CONFIG.tagline}</p>
          <span>Good Food. Homemade Feel. Happy Meals.</span>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} {APP_CONFIG.brandName}.
            All Rights Reserved.
          </p>
          <p>Made with ♥ for the love of homemade food.</p>
        </div>
      </footer>
    </main>
  );
}
