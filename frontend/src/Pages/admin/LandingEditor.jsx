import { useState } from "react";
import { assets, labels, plans, steps, benefits } from "../public/landing";
async function resize(file) {
  if (!file || file.size > 12000000) throw Error();
  const img = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  for (const size of [1200, 900, 640, 420]) {
    const scale = Math.min(1, size / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/webp", 0.82);
    if (url.length < 245000) {
      img.close();
      return url;
    }
  }
  img.close();
  throw Error();
}
export default function LandingEditor({ settings, setSettings }) {
  const [error, warn] = useState("");
  const values = settings.landing || {};
  function set(k, v) {
    setSettings((s) => ({ ...s, landing: { ...s.landing, [k]: v } }));
  }
  function field(name, key, initial) {
    const value = values[key] ?? initial;
    const label = name.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
    if (["image", "logo", "hero"].includes(name))
      return (
        <div key={key}>
          <label>
            {label}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={async (e) => {
                const file = e.target.files[0];
                e.target.value = "";
                if (file)
                  try {
                    set(key, await resize(file));
                    warn("");
                  } catch {
                    warn("Choose a smaller PNG, JPEG or WebP image.");
                  }
              }}
            />
          </label>
          {value && <img src={value} alt={name} />}
          <div>
            <button type="button" onClick={() => set(key, "")}>
              Remove
            </button>
            <button type="button" onClick={() => set(key, undefined)}>
              Restore original
            </button>
          </div>
        </div>
      );
    return (
      <label key={key}>
        {label}
        <input
          value={value}
          maxLength={600}
          required={key.endsWith("link")}
          onChange={(e) => set(key, e.target.value)}
        />
      </label>
    );
  }
  function group(title, data, prefix = "") {
    return (
      <details key={title}>
        <summary>{title}</summary>
        <div className="kp-grid">
          {Object.entries(data)
            .filter(([k]) => k !== "Icon")
            .map(([k, v]) => field(k, prefix + k, v))}
        </div>
      </details>
    );
  }
  return (
    <section className="kp-card">
      <h2>Landing page editor</h2>
      <p>
        Use internal links such as /plans/basic or /customize. Choose photos up to 12 MB. Check the
        preview, then save website settings.
      </p>
      <p role="alert">{error}</p>
      {group("Logo and hero", assets)}
      {group("Navigation, buttons and footer", labels)}
      {[
        ["plan", plans],
        ["step", steps],
        ["benefit", benefits],
      ].map(([key, rows]) =>
        rows.map((row, i) => group(key.toUpperCase() + " " + (i + 1), row, key + i)),
      )}
    </section>
  );
}
