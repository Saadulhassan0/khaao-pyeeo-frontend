import EmailSettingsSectionFormGrid from "./EmailSettingsSectionFormGrid";
import { useEffect, useState } from "react";
import { Mail, Save, Send } from "lucide-react";
import {
  fetchEmailSettings,
  saveEmailSettings,
  sendEmailTest,
} from "../../../services/emailSettingsService";

const defaults = {
  enabled: false,
  senderName: "KHAAO PYEEO",
  senderEmail: "khaaopyeeo@gmail.com",
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  username: "",
  hasPassword: false,
};

export default function EmailSettingsSection() {
  const [settings, setSettings] = useState(defaults);
  const [password, setPassword] = useState("");
  const [testRecipient, setTestRecipient] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchEmailSettings()
      .then((data) => {
        setSettings({ ...defaults, ...data });
      })
      .catch((error) => {
        setMessage(error.message || "Could not load email settings.");
      })
      .finally(() => setLoading(false));
  }, []);

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;

    setSettings((old) => ({
      ...old,
      [name]: type === "checkbox" ? checked : value,
    }));

    setMessage("");
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const payload = {
        ...settings,
        port: Number(settings.port),
        password,
      };

      const saved = await saveEmailSettings(payload);

      setSettings({ ...defaults, ...saved });
      setPassword("");
      setMessage("Email settings saved successfully.");
    } catch (error) {
      setMessage(error.message || "Could not save email settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!testRecipient.trim()) {
      setMessage("Enter a test recipient email address.");
      return;
    }

    setTesting(true);
    setMessage("");

    try {
      const result = await sendEmailTest(testRecipient.trim());
      setMessage(result.message || "Test email sent successfully.");
    } catch (error) {
      setMessage(error.message || "Email test failed.");
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <section className="settings-section">
        <p>Loading email settings...</p>
      </section>
    );
  }

  return (
    <section className="settings-section">
      <div className="settings-section-heading">
        <span>
          <Mail size={19} />
        </span>
        <div>
          <h2>Email Notifications</h2>
          <p>Configure the business sender account for customer notifications.</p>
        </div>
      </div>

      {settings.viaApi ? (
        <p>Brevo delivers email using the verified sender configured on the server. Saved SMTP settings are retained.</p>
      ) : (
      <form onSubmit={handleSave}>
        <EmailSettingsSectionFormGrid
          settings={settings}
          password={password}
          setPassword={setPassword}
          updateField={updateField}
        />

        <div className="settings-field">
          <label>
            <input
              type="checkbox"
              name="secure"
              checked={Boolean(settings.secure)}
              onChange={updateField}
            />{" "}
            Use secure SMTP connection (usually port 465)
          </label>
        </div>

        <div className="settings-field">
          <label>
            <input
              type="checkbox"
              name="enabled"
              checked={Boolean(settings.enabled)}
              onChange={updateField}
            />{" "}
            Enable customer email notifications
          </label>
        </div>

        <div className="settings-actions">
          <button type="submit" className="settings-save-btn" disabled={saving}>
            <Save size={17} />
            {saving ? "Saving..." : "Save Email Settings"}
          </button>
        </div>
      </form>)}

      <div className="settings-form-grid">
        <div className="settings-field">
          <label>Test Recipient Email</label>
          <input
            type="email"
            value={testRecipient}
            onChange={(event) => setTestRecipient(event.target.value)}
            placeholder="Enter an email address to receive a test"
          />
        </div>
      </div>

      <div className="settings-actions">
        <button
          type="button"
          className="settings-save-btn"
          onClick={handleTest}
          disabled={testing || (!settings.viaApi && !settings.enabled)}
        >
          <Send size={17} />
          {testing ? "Sending..." : "Send Test Email"}
        </button>
      </div>

      {message && (
        <p className="settings-saved" role="status">
          {message}
        </p>
      )}
    </section>
  );
}
