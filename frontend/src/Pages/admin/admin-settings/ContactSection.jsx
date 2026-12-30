import { Phone } from "lucide-react";

export default function ContactSection({ settings, update }) {
  const fields = [
    ["businessName", "Business Name"],
    ["phone", "Contact Number"],
    ["email", "Business Email"],
    ["whatsapp", "WhatsApp Number"],
    ["websiteTitle", "Website Title"],
  ];

  return (
    <section className="settings-section">
      <div className="settings-section-heading">
        <span>
          <Phone size={19} />
        </span>
        <div>
          <h2>Business Contact Details</h2>
          <p>Contact Us shows both numbers separately. The WhatsApp link opens a chat without sending a message.</p>
        </div>
      </div>

      <div className="settings-form-grid">
        {fields.map(([name, label]) => (
          <div className="settings-field" key={name}>
            <label htmlFor={"business-" + name}>{label}</label>
            <input
              id={"business-" + name}
              name={name}
              placeholder={name === "whatsapp" ? "03XX XXXXXXX or +92 3XX XXXXXXX" : undefined}
              type={name === "email" ? "email" : "text"}
              value={settings[name] || ""}
              onChange={update}
            />
          </div>
        ))}

        <div className="settings-field full-width">
          <label>Business Address / Location</label>
          <textarea name="address" rows="2" value={settings.address || ""} onChange={update} />
        </div>
      </div>
    </section>
  );
}
