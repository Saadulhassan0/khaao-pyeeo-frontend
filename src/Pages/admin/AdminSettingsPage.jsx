
import { useEffect, useState } from "react";
import { Save, RotateCcw, Settings, Phone, Globe, Palette } from "lucide-react";
import {
  getRecords,
  saveRecords,
  DATA_UPDATED_EVENT,
} from "../../services/dataService";
import "../../styles/layouts/admin-settings.css";

// Default values are used only when no settings have been saved yet.
const initialSettings = {
  businessName: "",
  phone: "",
  email: "",
  address: "",
  whatsapp: "",
  websiteTitle: "",
  tagline: "",
  aboutContent: "",
  homeContent: "",
  brandName: "KHAAO PYEEO",
  primaryColor: "#843f23",
  secondaryColor: "#fff4e7",
};

// Load saved website settings and preserve defaults for missing fields.
const loadSettings = () => ({
  ...initialSettings,
  ...getRecords("websiteSettings"),
});

function AdminSettingsPage() {
  const [settings, setSettings] = useState(loadSettings);
  const [saved, setSaved] = useState(false);

  // Refresh settings if another page or browser tab updates them.
  useEffect(() => {
    const refresh = (event) => {
      if (
        !event?.detail?.collection ||
        event.detail.collection === "websiteSettings"
      ) {
        setSettings(loadSettings());
      }
    };

    window.addEventListener(DATA_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);

    return () => {
      window.removeEventListener(DATA_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  // Update the field currently being edited.
  const updateField = (e) => {
    const { name, value } = e.target;
    setSettings((prev) => ({ ...prev, [name]: value }));
    setSaved(false);
  };

  // Save all settings permanently in browser localStorage.
  const handleSave = (e) => {
    e.preventDefault();

    const success = saveRecords("websiteSettings", settings);

    if (success) {
      setSaved(true);
      alert("Website settings saved successfully!");
    } else {
      alert("Unable to save settings. Please try again.");
    }
  };

  // Reset the form and persist the default settings.
  const handleReset = () => {
    if (!window.confirm("Reset all settings to their initial values?")) return;

    const success = saveRecords("websiteSettings", initialSettings);

    if (success) {
      setSettings({ ...initialSettings });
      setSaved(true);
      alert("Settings have been reset successfully.");
    } else {
      alert("Unable to reset settings.");
    }
  };

  return (
    <div className="admin-settings-page">
      <div className="admin-settings-heading">
        <div>
          <h1>Website Settings</h1>
          <p>Manage business details, website content and brand information.</p>
        </div>
        <div className="settings-heading-icon">
          <Settings size={23} />
        </div>
      </div>

      <form onSubmit={handleSave}>
        <section className="settings-section">
          <div className="settings-section-heading">
            <span><Phone size={19} /></span>
            <div>
              <h2>Business Contact Details</h2>
              <p>Edit the contact information displayed on the website.</p>
            </div>
          </div>

          <div className="settings-form-grid">
            <div className="settings-field">
              <label>Business Name</label>
              <input name="businessName" value={settings.businessName} onChange={updateField} placeholder="Enter business name" />
            </div>
            <div className="settings-field">
              <label>Contact Number</label>
              <input name="phone" value={settings.phone} onChange={updateField} placeholder="Enter contact number" />
            </div>
            <div className="settings-field">
              <label>Business Email</label>
              <input type="email" name="email" value={settings.email} onChange={updateField} placeholder="Enter business email" />
            </div>
            <div className="settings-field">
              <label>WhatsApp Number</label>
              <input name="whatsapp" value={settings.whatsapp} onChange={updateField} placeholder="Enter WhatsApp number" />
            </div>
            <div className="settings-field full-width">
              <label>Business Address</label>
              <textarea name="address" value={settings.address} onChange={updateField} rows="3" placeholder="Enter business address" />
            </div>
          </div>
        </section>

        <section className="settings-section">
          <div className="settings-section-heading">
            <span><Globe size={19} /></span>
            <div>
              <h2>Website Content</h2>
              <p>Edit the main website text content.</p>
            </div>
          </div>

          <div className="settings-form-grid">
            <div className="settings-field">
              <label>Website Title</label>
              <input name="websiteTitle" value={settings.websiteTitle} onChange={updateField} placeholder="Enter website title" />
            </div>
            <div className="settings-field">
              <label>Tagline</label>
              <input name="tagline" value={settings.tagline} onChange={updateField} placeholder="Enter website tagline" />
            </div>
            <div className="settings-field full-width">
              <label>About Website Content</label>
              <textarea name="aboutContent" value={settings.aboutContent} onChange={updateField} rows="4" placeholder="Enter approved About page content" />
            </div>
            <div className="settings-field full-width">
              <label>Home Page Content</label>
              <textarea name="homeContent" value={settings.homeContent} onChange={updateField} rows="4" placeholder="Enter approved home page content" />
            </div>
          </div>
        </section>

        <section className="settings-section">
          <div className="settings-section-heading">
            <span><Palette size={19} /></span>
            <div>
              <h2>Brand Information</h2>
              <p>Manage the brand name and basic color values.</p>
            </div>
          </div>

          <div className="settings-form-grid">
            <div className="settings-field">
              <label>Brand Name</label>
              <input name="brandName" value={settings.brandName} onChange={updateField} placeholder="Enter brand name" />
            </div>
            <div className="settings-field">
              <label>Primary Brand Color</label>
              <div className="settings-color-field">
                <input type="color" name="primaryColor" value={settings.primaryColor} onChange={updateField} />
                <span>{settings.primaryColor}</span>
              </div>
            </div>
            <div className="settings-field">
              <label>Secondary Brand Color</label>
              <div className="settings-color-field">
                <input type="color" name="secondaryColor" value={settings.secondaryColor} onChange={updateField} />
                <span>{settings.secondaryColor}</span>
              </div>
            </div>
          </div>
        </section>

        <div className="settings-actions">
          {saved && <span className="settings-saved">Settings saved successfully.</span>}
          <button type="button" className="settings-reset-btn" onClick={handleReset}>
            <RotateCcw size={17} /> Reset
          </button>
          <button type="submit" className="settings-save-btn">
            <Save size={17} /> Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminSettingsPage;
