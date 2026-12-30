import { Palette } from "lucide-react";

export default function BrandSection({ settings, update }) {
  const colors = [
    ["primaryColor", "Primary Brand Color"],
    ["secondaryColor", "Secondary Brand Color"],
  ];

  return (
    <section className="settings-section">
      <div className="settings-section-heading">
        <span>
          <Palette size={19} />
        </span>
        <div>
          <h2>Brand Information</h2>
          <p>Manage brand name and website theme colors.</p>
        </div>
      </div>

      <div className="settings-form-grid">
        <div className="settings-field">
          <label>Brand Name</label>
          <input name="brandName" value={settings.brandName || ""} onChange={update} />
        </div>

        {colors.map(([name, label]) => (
          <div className="settings-field" key={name}>
            <label>{label}</label>
            <div className="settings-color-field">
              <input type="color" name={name} value={settings[name]} onChange={update} />
              <span>{settings[name]}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
