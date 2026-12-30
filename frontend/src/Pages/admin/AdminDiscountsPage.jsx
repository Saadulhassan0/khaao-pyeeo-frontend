import { useInitialLoad } from "../../hooks/useInitialLoad";
import AdminDiscountsDiscountForm from "./AdminDiscountsDiscountForm";
import { useState } from "react";
import { Pencil, Trash2, Percent } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-discounts.css";

const emptyForm = {
  name: "",
  minHeadcount: "",
  maxHeadcount: "",
  discount: "",
};

export default function AdminDiscountsPage() {
  const [tiers, setTiers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTiers() {
    try {
      setLoading(true);
      const result = await apiRequest("/admin/discount-tiers");
      setTiers(result.data || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load discount tiers.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadTiers);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  };

  async function saveTier(event) {
    event.preventDefault();

    const name = form.name.trim();
    const min = Number(form.minHeadcount);
    const max = form.maxHeadcount === "" ? null : Number(form.maxHeadcount);
    const discount = Number(form.discount);

    if (!name || !Number.isFinite(min) || min < 3) {
      setError("Enter a tier name and a minimum headcount of at least 3.");
      return;
    }

    if (max !== null && (!Number.isFinite(max) || max < min)) {
      setError("Maximum headcount cannot be less than minimum headcount.");
      return;
    }

    if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
      setError("Enter a discount between 0 and 100.");
      return;
    }

    try {
      setError("");
      const payload = {
        name,
        minHeadcount: min,
        maxHeadcount: max,
        discount,
      };

      if (editingId) {
        await apiRequest(`/admin/discount-tiers/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/admin/discount-tiers", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      await loadTiers();
      resetForm();
    } catch (err) {
      setError(err.message || "Unable to save discount tier.");
    }
  }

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
    setEditingId(tier._id);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  async function deleteTier(id) {
    if (!window.confirm("Delete this discount tier?")) return;
    try {
      await apiRequest(`/admin/discount-tiers/${id}`, { method: "DELETE" });
      await loadTiers();
      if (editingId === id) resetForm();
    } catch (err) {
      setError(err.message || "Unable to delete discount tier.");
    }
  }

  const filteredTiers = tiers.filter((tier) =>
    String(tier.name || "")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="admin-discounts">
      <header className="discounts-heading">
        <div>
          <span className="discounts-eyebrow">ADMIN MANAGEMENT</span>
          <h1>Corporate Discount Management</h1>
          <p>Configure discount percentages and eligible headcount ranges.</p>
        </div>

        <div className="discounts-heading-icon">
          <Percent size={25} />
        </div>
      </header>

      <AdminDiscountsDiscountForm
        form={form}
        editingId={editingId}
        error={error}
        updateField={updateField}
        resetForm={resetForm}
        saveTier={saveTier}
      />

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

        {loading ? (
          <div className="discount-empty">
            <p>Loading discount tiers...</p>
          </div>
        ) : filteredTiers.length === 0 ? (
          <div className="discount-empty">
            <Percent size={34} />
            <h3>No discount tiers added</h3>
            <p>Create a tier to configure its headcount range and discount.</p>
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
                  <tr id={"record-" + tier._id} key={tier._id}>
                    <td>{tier.name}</td>
                    <td>{tier.minHeadcount}</td>
                    <td>{tier.maxHeadcount ?? "No limit"}</td>
                    <td>{tier.discount}%</td>

                    <td>
                      <div className="discount-actions">
                        <button type="button" title="Edit" onClick={() => editTier(tier)}>
                          <Pencil size={16} />
                        </button>

                        <button type="button" title="Delete" onClick={() => deleteTier(tier._id)}>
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
