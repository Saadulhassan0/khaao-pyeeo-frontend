import { ArrowDown, ArrowUp, Globe, Plus, Trash2 } from "lucide-react";
import { createSettingsId } from "./SettingsDefaults";

export default function FooterSection({ settings, update, updateList, setSettings }) {
  const addSection = () => {
    setSettings((old) => ({
      ...old,
      footerSections: [
        ...old.footerSections,
        {
          id: createSettingsId(),
          title: "New section",
          content: "",
          order: old.footerSections.length,
        },
      ],
    }));
  };

  const moveSection = (index, direction) => {
    setSettings((old) => {
      const list = [...old.footerSections];
      const target = index + direction;

      if (target < 0 || target >= list.length) return old;

      [list[index], list[target]] = [list[target], list[index]];

      return {
        ...old,
        footerSections: list.map((item, order) => ({
          ...item,
          order,
        })),
      };
    });
  };

  const removeSection = (id) => {
    setSettings((old) => ({
      ...old,
      footerSections: old.footerSections.filter((item) => item.id !== id),
    }));
  };

  return (
    <section className="settings-section">
      <div className="settings-section-heading">
        <span>
          <Globe size={19} />
        </span>
        <div>
          <h2>About Us & Custom Footer Sections</h2>
          <p>Add, edit, remove and reorder footer content.</p>
        </div>
      </div>

      <div className="settings-field">
        <label>About Us Content</label>
        <textarea
          name="aboutContent"
          rows="4"
          value={settings.aboutContent || ""}
          onChange={update}
        />
      </div>

      {settings.footerSections.map((item, index) => (
        <div className="settings-repeat-row" key={item.id}>
          <div className="settings-field">
            <label>Section Heading</label>
            <input
              value={item.title}
              onChange={(event) =>
                updateList("footerSections", item.id, "title", event.target.value)
              }
            />
          </div>

          <div className="settings-field">
            <label>Section Content</label>
            <textarea
              rows="2"
              value={item.content}
              onChange={(event) =>
                updateList("footerSections", item.id, "content", event.target.value)
              }
            />
          </div>

          <div className="settings-row-actions">
            <button
              type="button"
              onClick={() => moveSection(index, -1)}
              aria-label="Move section up"
            >
              <ArrowUp size={16} />
            </button>
            <button
              type="button"
              onClick={() => moveSection(index, 1)}
              aria-label="Move section down"
            >
              <ArrowDown size={16} />
            </button>
            <button
              type="button"
              onClick={() => removeSection(item.id)}
              aria-label="Delete section"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}

      <button className="settings-add-btn" type="button" onClick={addSection}>
        <Plus size={16} /> Add Footer Section
      </button>
    </section>
  );
}
