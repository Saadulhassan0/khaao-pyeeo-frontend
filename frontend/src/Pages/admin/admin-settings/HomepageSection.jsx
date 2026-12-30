import { Globe } from "lucide-react";

export default function HomepageSection({ settings, update }) {
  const fields = [
    ["tagline", "Tagline"],
    ["heroTitle", "Hero Heading"],
    ["heroDescription", "Hero Description"],
    ["plansHeading", "Plans Heading"],
    ["plansDescription", "Plans Description"],
    ["howHeading", "How It Works Heading"],
    ["benefitsHeading", "Benefits Heading"],
    ["footerClosing", "Footer Closing Line"],
  ];

  return (
    <section className="settings-section">
      <div className="settings-section-heading">
        <span>
          <Globe size={19} />
        </span>
        <div>
          <h2>Homepage Content</h2>
          <p>Edit homepage headings and descriptions.</p>
        </div>
      </div>

      <div className="settings-form-grid">
        {fields.map(([name, label]) => (
          <div className="settings-field" key={name}>
            <label>{label}</label>
            <input name={name} value={settings[name] || ""} onChange={update} />
          </div>
        ))}

        <div className="settings-field full-width">
          <label>Homepage Intro / Additional Content</label>
          <textarea
            name="homeContent"
            rows="3"
            value={settings.homeContent || ""}
            onChange={update}
          />
        </div>
      </div>
    </section>
  );
}
