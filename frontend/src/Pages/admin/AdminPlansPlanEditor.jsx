import { Save, X } from "lucide-react";

export default function AdminPlansPlanEditor({
  editingId,
  form,
  message,
  saving,
  cancelEditing,
  handleChange,
  handleSave,
}) {
  return (
    <section className="admin-plan-editor">
      <div className="admin-plan-editor-heading">
        <div>
          <span>PLAN SETTINGS</span>
          <h2>{editingId === "new" ? "Create New Plan" : `Edit ${form.name} Plan`}</h2>
        </div>

        <button type="button" onClick={cancelEditing} aria-label="Close editor">
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSave}>
        <label>
          Plan Name
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            placeholder="Enter plan name"
          />
        </label>

        <label>
          Plan Description
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="2"
            placeholder="Enter plan description"
          />
        </label>

        <label>
          Plan Features
          <textarea
            name="features"
            value={form.features}
            onChange={handleChange}
            rows="3"
            placeholder="Enter plan features"
          />
        </label>

        <label>
          Included Meals
          <textarea
            name="meals"
            value={form.meals}
            onChange={handleChange}
            rows="3"
            placeholder="Enter included meals"
          />
        </label>

        <div className="admin-plan-price-fields">
          <label>
            Weekly Price
            <input
              type="number"
              min="0"
              step="0.01"
              name="weeklyPrice"
              value={form.weeklyPrice}
              onChange={handleChange}
              placeholder="Weekly price"
            />
          </label>

          <label>
            Monthly Price
            <input
              type="number"
              min="0"
              step="0.01"
              name="monthlyPrice"
              value={form.monthlyPrice}
              onChange={handleChange}
              placeholder="Monthly price"
            />
          </label>
        </div>

        {message && (
          <p className="admin-plan-message" role="status">
            {message}
          </p>
        )}

        <div className="admin-plan-editor-actions">
          <button type="submit" className="admin-plan-save-button" disabled={saving}>
            <Save size={17} />
            {saving ? "Saving..." : "Save Plan"}
          </button>

          <button type="button" className="admin-plan-cancel-button" onClick={cancelEditing}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
