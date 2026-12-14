
import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Percent,
} from "lucide-react";
import {
  getRecords,
  addRecord,
  updateRecord,
  deleteRecord,
  DATA_UPDATED_EVENT,
} from "../../services/dataService";
import "../../styles/layouts/admin-discounts.css";

// Keep the empty form structure consistent for adding and editing tiers.
const emptyForm = {
  name: "",
  minHeadcount: "",
  maxHeadcount: "",
  discount: "",
};

export default function AdminDiscountsPage() {
  // Load existing discount tiers from shared browser storage.
  const [tiers, setTiers] = useState(() =>
    getRecords("discountTiers")
  );

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  // Keep the displayed list synchronized with shared discount records.
  useEffect(() => {
    const refreshTiers = (event) => {
      if (
        event.type === "storage" ||
        event.detail?.collection === "discountTiers"
      ) {
        setTiers(getRecords("discountTiers"));
      }
    };

    window.addEventListener(DATA_UPDATED_EVENT, refreshTiers);
    window.addEventListener("storage", refreshTiers);

    return () => {
      window.removeEventListener(DATA_UPDATED_EVENT, refreshTiers);
      window.removeEventListener("storage", refreshTiers);
    };
  }, []);

  // Update the form field currently being edited.
  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // Reset the form and leave edit mode.
  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  // Validate and save a new discount tier or update an existing one.
  const saveTier = (event) => {
    event.preventDefault();

    const name = form.name.trim();
    const min = Number(form.minHeadcount);
    const max =
      form.maxHeadcount === "" ? null : Number(form.maxHeadcount);
    const discount = Number(form.discount);

    // Require a valid name and positive minimum headcount.
    if (!name || !Number.isFinite(min) || min < 1) {
      alert("Enter a tier name and a minimum headcount of at least 1.");
      return;
    }

    // Allow an empty maximum to represent an unlimited headcount.
    if (
      max !== null &&
      (!Number.isFinite(max) || max < min)
    ) {
      alert("Maximum headcount cannot be less than minimum headcount.");
      return;
    }

    // Keep discount percentages within the valid 0–100 range.
    if (
      !Number.isFinite(discount) ||
      discount < 0 ||
      discount > 100
    ) {
      alert("Enter a discount between 0 and 100.");
      return;
    }

    const record = {
      name,
      minHeadcount: min,
      maxHeadcount: max,
      discount,
    };

    // Use the shared data service so records remain after refresh.
    const saved = editingId
      ? updateRecord("discountTiers", editingId, record)
      : addRecord("discountTiers", record);

    if (!saved) {
      alert("Unable to save this discount tier. Please try again.");
      return;
    }

    setTiers(getRecords("discountTiers"));
    resetForm();
  };

  // Load a saved tier into the form for editing.
  const editTier = (tier) => {
    setForm({
      name: tier.name || "",
      minHeadcount: String(tier.minHeadcount ?? ""),
      maxHeadcount:
        tier.maxHeadcount === null || tier.maxHeadcount === undefined
          ? ""
          : String(tier.maxHeadcount),
      discount: String(tier.discount ?? ""),
    });

    setEditingId(tier.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Ask for confirmation before deleting a discount tier.
  const deleteTier = (id) => {
    if (!window.confirm("Delete this discount tier?")) {
      return;
    }

    const deleted = deleteRecord("discountTiers", id);

    if (!deleted) {
      alert("Unable to delete this discount tier.");
      return;
    }

    setTiers(getRecords("discountTiers"));

    // Clear the form if the deleted tier was being edited.
    if (editingId === id) {
      resetForm();
    }
  };

  // Filter tiers by their names without changing the saved records.
  const filteredTiers = tiers.filter((tier) =>
    String(tier.name || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="admin-discounts">
      <header className="discounts-heading">
        <div>
          <span className="discounts-eyebrow">ADMIN MANAGEMENT</span>
          <h1>Corporate Discount Management</h1>
          <p>
            Configure discount percentages and eligible headcount ranges.
          </p>
        </div>

        <div className="discounts-heading-icon">
          <Percent size={25} />
        </div>
      </header>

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
              min="1"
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
              min="1"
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

        <div className="discount-form-actions">
          {editingId && (
            <button
              type="button"
              className="discount-cancel"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}

          <button type="submit" className="discount-save">
            <Plus size={17} />
            {editingId ? "Save Changes" : "Add Tier"}
          </button>
        </div>
      </form>

      <section className="discount-list">
        <div className="discount-list-heading">
          <div>
            <h2>Configured Discount Tiers</h2>
            <p>{tiers.length} tiers configured</p>
          </div>

          <input
            className="discount-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tiers..."
          />
        </div>

        {filteredTiers.length === 0 ? (
          <div className="discount-empty">
            <Percent size={34} />
            <h3>No discount tiers added</h3>
            <p>
              Create a tier to configure its headcount range and discount.
            </p>
          </div>
        ) : (
          <div className="discount-table-wrap">
            <table className="discount-table">
              <thead>
                <tr>
                  <th>Tier Name</th>
                  <th>Minimum Headcount</th>
                  <th>Maximum Headcount</th>
                  <th>Discount</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTiers.map((tier) => (
                  <tr key={tier.id}>
                    <td>{tier.name}</td>
                    <td>{tier.minHeadcount}</td>
                    <td>{tier.maxHeadcount ?? "No limit"}</td>
                    <td>{tier.discount}%</td>

                    <td>
                      <div className="discount-actions">
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => editTier(tier)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete"
                          onClick={() => deleteTier(tier.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
