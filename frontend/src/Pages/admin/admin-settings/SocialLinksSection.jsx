import { Globe, Plus, Trash2 } from "lucide-react";
import { createSettingsId } from "./SettingsDefaults";

export default function SocialLinksSection({ settings, updateList, setSettings }) {
  const addSocial = (label) => {
    setSettings((old) => ({
      ...old,
      socialLinks: [
        ...old.socialLinks,
        {
          id: createSettingsId(),
          label,
          url: "",
        },
      ],
    }));
  };

  const removeSocial = (id) => {
    setSettings((old) => ({
      ...old,
      socialLinks: old.socialLinks.filter((item) => item.id !== id),
    }));
  };

  return (
    <section className="settings-section">
      <div className="settings-section-heading">
        <span>
          <Globe size={19} />
        </span>
        <div>
          <h2>Social Media Links</h2>
          <p>Paste each full page URL starting with https:// and save settings to show it under About Us.</p>
        </div>
      </div>

      {settings.socialLinks.map((item) => (
        <div className="settings-repeat-row" key={item.id}>
          <div className="settings-field">
            <label>Platform / Label</label>
            <input
              aria-label="Platform name"
              required
              value={item.label}
              onChange={(event) => updateList("socialLinks", item.id, "label", event.target.value)}
            />
          </div>

          <div className="settings-field">
            <label>URL</label>
            <input
              type="url"
              aria-label={item.label + " URL"}
              placeholder="https://..."
              required
              value={item.url}
              onChange={(event) => updateList("socialLinks", item.id, "url", event.target.value)}
            />
          </div>

          <button
            type="button"
            onClick={() => removeSocial(item.id)}
            aria-label="Remove social link"
          >
            <Trash2 size={17} />
          </button>
        </div>
      ))}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {["Facebook", "Instagram", "Social Link"].map((label) => (
          <button
            className="settings-add-btn"
            key={label}
            type="button"
            onClick={() => addSocial(label)}
          >
            <Plus size={16} /> Add {label}
          </button>
        ))}
      </div>
    </section>
  );
}
