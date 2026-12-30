import { Plus } from "lucide-react";

export default function AdminDiscountsDiscountForm({
  form,
  editingId,
  error,
  updateField,
  resetForm,
  saveTier,
}) {
  return (
    <form className="discount-form" onSubmit={saveTier}>
      <h2>{editingId ? "Edit Discount Tier" : "Add Discount Tier"}</h2>

      <div className="discount-form-grid">
        <label>
          Tier Name
          <input
            name="name"
            value={form.name}
            onChange={updateField}
            placeholder="Enter tier name"
            required
          />
        </label>

        <label>
          Minimum Headcount
          <input
            type="number"
            name="minHeadcount"
            min="3"
            step="1"
            value={form.minHeadcount}
            onChange={updateField}
            placeholder="Minimum people"
            required
          />
        </label>

        <label>
          Maximum Headcount
          <input
            type="number"
            name="maxHeadcount"
            min="3"
            step="1"
            value={form.maxHeadcount}
            onChange={updateField}
            placeholder="Leave blank for no upper limit"
          />
        </label>

        <label>
          Discount Percentage
          <div className="discount-percent-input">
            <input
              type="number"
              name="discount"
              min="0"
              max="100"
              step="0.01"
              value={form.discount}
              onChange={updateField}
              placeholder="Enter percentage"
              required
            />
            <span>%</span>
          </div>
        </label>
      </div>

      {error && <p className="discount-form-error">{error}</p>}

      <div className="discount-form-actions">
        {editingId && (
          <button type="button" className="discount-cancel" onClick={resetForm}>
            Cancel
          </button>
        )}

        <button type="submit" className="discount-save">
          <Plus size={17} />
          {editingId ? "Save Changes" : "Add Tier"}
        </button>
      </div>
    </form>
  );
}
