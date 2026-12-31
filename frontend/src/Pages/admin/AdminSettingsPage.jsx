import { useEffect, useState } from "react";
import { Save, Settings } from "lucide-react";
import {
  fetchAdminWebsiteSettings,
  saveAdminWebsiteSettings,
} from "../../services/websiteSettingsService";
import { settingsDefaults } from "./admin-settings/SettingsDefaults";
import LandingEditor from "./LandingEditor";
import ActivityHistory from "../authentication/ActivityHistory";
import LogoutAll from "../authentication/LogoutAll";
import AlertSettings from "./AlertSettings";
import ContactSection from "./admin-settings/ContactSection";
import HomepageSection from "./admin-settings/HomepageSection";
import FooterSection from "./admin-settings/FooterSection";
import SocialLinksSection from "./admin-settings/SocialLinksSection";
import BrandSection from "./admin-settings/BrandSection";
import PaymentAccountsSection from "./admin-settings/PaymentAccountsSection";
import EmailSettingsSection from "./admin-settings/EmailSettingsSection";
import { updateSetting, updateSettingsList } from "./admin-settings/SettingsHelpers";
import "../../styles/layouts/admin-settings.css";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(settingsDefaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchAdminWebsiteSettings()
      .then((data) => {
        setSettings({ ...settingsDefaults, ...data });
      })
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, []);

  const update = (event) => updateSetting(setSettings, event);

  const updateList = (field, id, key, value) =>
    updateSettingsList(setSettings, field, id, key, value);

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const saved = await saveAdminWebsiteSettings(settings);
      setSettings({ ...settingsDefaults, ...saved });
      setMessage("Website settings saved to MongoDB.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-settings-page">
        <p>Loading website settings...</p>
      </div>
    );
  }

  return (
    <div className="admin-settings-page">
      <div className="admin-settings-heading">
        <div>
          <h1>Website Settings</h1>
          <p>Manage public business details, homepage content and footer sections.</p>
        </div>

        <div className="settings-heading-icon">
          <Settings size={23} />
        </div>
      </div>

      <form onSubmit={handleSave}>
        <ContactSection settings={settings} update={update} />

        <HomepageSection settings={settings} update={update} />

        <LandingEditor settings={settings} setSettings={setSettings} />
        <FooterSection
          settings={settings}
          update={update}
          updateList={updateList}
          setSettings={setSettings}
        />

        <SocialLinksSection settings={settings} updateList={updateList} setSettings={setSettings} />

        <BrandSection settings={settings} update={update} />

        <PaymentAccountsSection settings={settings} update={update} />

        <div className="settings-actions">
          {message && <span className="settings-saved">{message}</span>}

          <button type="submit" className="settings-save-btn" disabled={saving}>
            <Save size={17} />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>

      <section className="settings-section"><h2>Account security</h2><LogoutAll/></section>
      <ActivityHistory admin />
      <AlertSettings />
      <EmailSettingsSection />
    </div>
  );
}
