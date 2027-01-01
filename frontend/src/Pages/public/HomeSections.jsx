const currentYear = new Date().getFullYear();
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { assets, labels } from "./landing";
import { useAuth } from "../../context/useAuth";
import { dashboard } from "../../dashboard";

export default function HomeSections({
  plans,
  loadError,
  retry,
  steps,
  benefits,
  settings,
  phoneHref,
  emailHref,
  whatsappHref,
  brand,
}) {
  const { user } = useAuth();
  const admin = user?.role === "admin";
  const c = { ...assets, ...labels, ...settings.landing };
  return (
    <main
      className="home-page"
      id="home"
      style={{
        "--brand-primary": settings.primaryColor,
        "--brand-secondary": settings.secondaryColor,
      }}
    >
      <header className="home-navbar">
        <Link to="/" className="home-brand">
          {c.logo && <img src={c.logo} alt={brand + " logo"} />}
          <span>{brand}</span>
          <span className="brand-tagline">{settings.tagline}</span>
        </Link>

        <nav className="home-nav-links">
          <a href="#home">{c.home}</a>
          <Link to="/plans">{c.menu}</Link>
          <a href="#plans">{c.planNav}</a>
          <a href="#about">{c.about}</a>
          <a href="#contact">{c.contact}</a>
        </nav>

        <Link to={user ? dashboard(user) : "/login"} className="nav-login">
          {user ? "Dashboard" : c.login}
        </Link>
      </header>
      {loadError && <div role="alert" className="kp-load-warning">
        Could not load {loadError}. <button type="button" onClick={retry}>Retry</button>
      </div>}

      <section className="home-hero">
        <div className="hero-content">
          <h1>{settings.heroTitle}</h1>
          <p>{settings.heroDescription}</p>

          {settings.homeContent && <p>{settings.homeContent}</p>}

          <Link to={user ? dashboard(user) : c.startlink} className="primary-button">
            {user ? "Dashboard" : c.start} <span>→</span>
          </Link>
        </div>

        <div className="hero-image">{c.hero && <img src={c.hero} alt={settings.heroTitle} />}</div>
      </section>

      <section className="home-plans" id="plans">
        <div className="section-heading">
          <h2>{settings.plansHeading}</h2>
          <p>{settings.plansDescription}</p>
        </div>

        <div className="plan-card-grid">
          {plans.map((plan, i) => (
            <article className="home-plan-card" key={i}>
              {plan.image && <img loading="lazy" src={plan.image} alt={plan.name} />}

              <div className="plan-card-content">
                <h3>{plan.name}</h3>
                <p>{plan.description}</p>

                <Link to={admin ? (plan.link==="/customize"?"/admin/customization":"/admin/plans") : plan.link} className="plan-button">
                  {admin ? "Manage plans" : plan.button} →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section">
        <h2 className="section-title">{settings.howHeading}</h2>

        <div className="steps-grid">
          {steps.map(({ title, description, Icon }, index) => (
            <div className="step-item" key={index}>
              <div className="step-icon">
                <Icon size={34} />
              </div>

              <div className="step-copy">
                <h3>{title}</h3>
                <p>{description}</p>
              </div>

              {index < 2 && <span className="step-arrow">→</span>}
            </div>
          ))}
        </div>
      </section>

      <section className="why-section">
        <h2 className="section-title">{settings.benefitsHeading}</h2>

        <div className="benefits-grid">
          {benefits.map(({ title, detail, Icon }, index) => (
            <div className="benefit-item" key={index}>
              <Icon size={38} />

              <p>
                <strong>{title}</strong>
                <span>{detail}</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="home-footer">
        <div className="footer-information">
          <section id="about" className="footer-column">
            <h2>{c.aboutTitle}</h2>
            <p>{settings.aboutContent}</p>
            {settings.socialLinks.length > 0 && (
              <div className="footer-social-links">
                {settings.socialLinks
                  .filter((item) => /^https?:\/\//i.test(item.url))
                  .map((item) => (
                    <a key={item.id} href={item.url} target="_blank" rel="noreferrer">
                      {item.label}
                    </a>
                  ))}
              </div>
            )}
          </section>

          <section id="contact" className="footer-column">
            <h2>{c.contactTitle}</h2>

            {settings.email && (
              <p>
                <Mail size={16} />
                <a href={emailHref}>{settings.email}</a>
              </p>
            )}

            {settings.phone && (
              <p>
                <Phone size={16} />
                <a href={phoneHref}>{settings.phone}</a>
              </p>
            )}

            {whatsappHref && (
              <p>
                <MessageCircle size={16} />
                <a href={whatsappHref} target="_blank" rel="noreferrer">
                  {c.chat || "WhatsApp"} · <bdi dir="ltr">{settings.whatsapp}</bdi>
                </a>
              </p>
            )}

            {settings.address && (
              <p>
                <MapPin size={16} />
                {settings.address}
              </p>
            )}

            {!settings.email && !settings.phone && !whatsappHref && !settings.address && (
              <p>Contact information will be updated soon.</p>
            )}
          </section>

          {settings.footerSections.map((section) => (
            <section className="footer-column" key={section.id}>
              <h2>{section.title}</h2>
              <p>{section.content}</p>
            </section>
          ))}
        </div>

        <div className="footer-brand-area">
          {c.logo && <img src={c.logo} alt={brand + " logo"} />}
          <h2>{brand}</h2>
          <p>{settings.tagline}</p>
          <span>{settings.footerClosing}</span>
        </div>

        <div className="footer-bottom">
          <p>
            © {currentYear} {brand}. {c.rights}
          </p>
          <p>{c.credit}</p>
        </div>
      </footer>
    </main>
  );
}
