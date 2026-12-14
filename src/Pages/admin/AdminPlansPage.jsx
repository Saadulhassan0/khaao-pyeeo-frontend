// React state keeps the editor responsive while the shared store persists plans.
import { useEffect, useState } from "react";
import { Pencil, Save, X, CheckCircle, CircleOff, Plus } from "lucide-react";
import { createPlanId, defaultPlans, getSavedPlans, savePlans, PLANS_UPDATED_EVENT } from "../../utils/planStore";
import "../../styles/layouts/admin-plans.css";

const emptyForm = { name: "", description: "", features: "", meals: "", weeklyPrice: "", monthlyPrice: "" };

export default function AdminPlansPage() {
  const [plans, setPlans] = useState(() => getSavedPlans());
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  // Refresh this screen if another open page changes the shared plans.
  useEffect(() => {
    const refresh = () => setPlans(getSavedPlans());
    window.addEventListener(PLANS_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(PLANS_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  function startEditing(plan) {
    setEditingId(plan.id);
    setForm({ name: plan.name || "", description: plan.description || "", features: plan.features || "", meals: plan.meals || "", weeklyPrice: plan.weeklyPrice ?? "", monthlyPrice: plan.monthlyPrice ?? "" });
    setMessage("");
  }

  function startCreating() {
    setEditingId("new");
    setForm(emptyForm);
    setMessage("");
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  // Validate required name and prices before adding or updating a plan.
  function handleSave(event) {
    event.preventDefault();
    const validPrice = (value) => value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0);
    if (!form.name.trim()) return setMessage("Please enter a plan name.");
    if (!validPrice(form.weeklyPrice) || !validPrice(form.monthlyPrice)) return setMessage("Enter valid non-negative prices.");
    const nextPlans = editingId === "new"
      ? [...plans, { ...form, id: createPlanId(form.name), name: form.name.trim(), active: true }]
      : plans.map((plan) => plan.id === editingId ? { ...plan, ...form, name: form.name.trim() } : plan);
    if (!savePlans(nextPlans)) return setMessage("Unable to save. Check browser storage.");
    setPlans(nextPlans);
    setMessage(editingId === "new" ? "New plan created and activated." : "Plan details saved.");
    setEditingId(null);
    setForm(emptyForm);
  }

  // Preserve the plan record while changing only its public availability.
  function togglePlanStatus(id) {
    const nextPlans = plans.map((plan) => plan.id === id ? { ...plan, active: !plan.active } : plan);
    if (!savePlans(nextPlans)) return setMessage("Unable to update plan status.");
    setPlans(nextPlans);
  }

  return (
    <main className="admin-plans-page">
      <header className="admin-plans-header"><span>ADMINISTRATION</span><h1>Plan Management</h1><p>Create, edit and control plans shown across the website.</p></header>
      <div className="admin-plans-notice"><strong>Shared Plan Catalogue</strong><p>Active plans appear on Public, Customer and Corporate plan pages.</p></div>
      <button type="button" className="admin-plan-save-button" onClick={startCreating}><Plus size={17} /> Create New Plan</button>
      <section className="admin-plan-grid">
        {plans.map((plan) => (
          <article className="admin-plan-card" key={plan.id}>
            <div className="admin-plan-card-header"><div><span className="admin-plan-label">{plan.id}</span><h2>{plan.name} Plan</h2></div><span className={`admin-plan-status ${plan.active ? "active" : "inactive"}`}>{plan.active ? "Active" : "Inactive"}</span></div>
            <p className="admin-plan-description">{plan.description || "No plan description added yet."}</p>
            <div className="admin-plan-details"><div><span>Included Meals</span><p>{plan.meals || "Not configured"}</p></div><div><span>Features</span><p>{plan.features || "Not configured"}</p></div></div>
            <div className="admin-plan-prices"><div><span>Weekly Price</span><strong>{plan.weeklyPrice === "" ? "Not set" : plan.weeklyPrice}</strong></div><div><span>Monthly Price</span><strong>{plan.monthlyPrice === "" ? "Not set" : plan.monthlyPrice}</strong></div></div>
            <div className="admin-plan-actions"><button type="button" className="admin-plan-edit-button" onClick={() => startEditing(plan)}><Pencil size={16} /> Edit Plan</button><button type="button" className="admin-plan-toggle-button" onClick={() => togglePlanStatus(plan.id)}>{plan.active ? <CircleOff size={16} /> : <CheckCircle size={16} />}{plan.active ? "Deactivate" : "Activate"}</button></div>
          </article>
        ))}
        {plans.length === 0 && <p>No plans found. Create your first plan.</p>}
      </section>
      {editingId && <section className="admin-plan-editor">
        <div className="admin-plan-editor-heading"><div><span>PLAN SETTINGS</span><h2>{editingId === "new" ? "Create New Plan" : `Edit ${form.name} Plan`}</h2></div><button type="button" onClick={cancelEditing} aria-label="Close editor"><X size={20} /></button></div>
        <form onSubmit={handleSave}>
          <label>Plan Name<input name="name" value={form.name} onChange={handleChange} required placeholder="Enter plan name" /></label>
          <label>Plan Description<textarea name="description" value={form.description} onChange={handleChange} rows="2" placeholder="Enter plan description" /></label>
          <label>Plan Features<textarea name="features" value={form.features} onChange={handleChange} rows="3" placeholder="Enter plan features" /></label>
          <label>Included Meals<textarea name="meals" value={form.meals} onChange={handleChange} rows="3" placeholder="Enter included meals" /></label>
          <div className="admin-plan-price-fields"><label>Weekly Price<input type="number" min="0" step="0.01" name="weeklyPrice" value={form.weeklyPrice} onChange={handleChange} placeholder="Weekly price" /></label><label>Monthly Price<input type="number" min="0" step="0.01" name="monthlyPrice" value={form.monthlyPrice} onChange={handleChange} placeholder="Monthly price" /></label></div>
          {message && <p className="admin-plan-message" role="status">{message}</p>}
          <div className="admin-plan-editor-actions"><button type="submit" className="admin-plan-save-button"><Save size={17} /> Save Plan</button><button type="button" className="admin-plan-cancel-button" onClick={cancelEditing}>Cancel</button></div>
        </form>
      </section>}
      {message && !editingId && <p className="admin-plan-message" role="status">{message}</p>}
      <p className="admin-plans-footer">Changes are saved in this browser for the frontend prototype.</p>
    </main>
  );
}
