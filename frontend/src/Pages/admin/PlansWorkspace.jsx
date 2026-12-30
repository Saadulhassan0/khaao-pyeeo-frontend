import AdminPlansPlanEditor from "./AdminPlansPlanEditor";
import { Pencil, CheckCircle, CircleOff, Plus, Trash2 } from "lucide-react";

export default function PlansWorkspace({
  plans,
  editingId,
  form,
  message,
  loading,
  saving,
  startEditing,
  startCreating,
  cancelEditing,
  handleChange,
  handleSave,
  togglePlanStatus,
  handleDelete,
}) {
  return (
    <main className="admin-plans-page">
      <header className="admin-plans-header">
        <span>ADMINISTRATION</span>
        <h1>Plan Management</h1>
        <p>Create, edit and control plans shown across the website.</p>
      </header>

      <div className="admin-plans-notice">
        <strong>Shared Plan Catalogue</strong>
        <p>
          Active plans appear on Public, Customer and Corporate plan pages. Plans are stored in
          MongoDB.
        </p>
      </div>

      <button type="button" className="admin-plan-save-button" onClick={startCreating}>
        <Plus size={17} /> Create New Plan
      </button>

      {loading ? (
        <p>Loading plans from database...</p>
      ) : (
        <section className="admin-plan-grid">
          {plans.map((plan) => (
            <article className="admin-plan-card" key={plan.id}>
              <div className="admin-plan-card-header">
                <div>
                  <span className="admin-plan-label">{plan.id}</span>
                  <h2>{plan.name} Plan</h2>
                </div>

                <span className={`admin-plan-status ${plan.active ? "active" : "inactive"}`}>
                  {plan.active ? "Active" : "Inactive"}
                </span>
              </div>

              <p className="admin-plan-description">
                {plan.description || "No plan description added yet."}
              </p>

              <div className="admin-plan-details">
                <div>
                  <span>Included Meals</span>
                  <p>{plan.meals || "Not configured"}</p>
                </div>
                <div>
                  <span>Features</span>
                  <p>{plan.features || "Not configured"}</p>
                </div>
              </div>

              <div className="admin-plan-prices">
                <div>
                  <span>Weekly Price</span>
                  <strong>{plan.weeklyPrice == null ? "Not set" : plan.weeklyPrice}</strong>
                </div>
                <div>
                  <span>Monthly Price</span>
                  <strong>{plan.monthlyPrice == null ? "Not set" : plan.monthlyPrice}</strong>
                </div>
              </div>

              <div className="admin-plan-actions">
                <button
                  type="button"
                  className="admin-plan-edit-button"
                  onClick={() => startEditing(plan)}
                >
                  <Pencil size={16} /> Edit Plan
                </button>

                <button
                  type="button"
                  className="admin-plan-toggle-button"
                  onClick={() => togglePlanStatus(plan)}
                >
                  {plan.active ? <CircleOff size={16} /> : <CheckCircle size={16} />}
                  {plan.active ? "Deactivate" : "Activate"}
                </button>

                <button
                  type="button"
                  className="admin-plan-toggle-button"
                  onClick={() => handleDelete(plan)}
                >
                  <Trash2 size={16} /> Delete
                </button>
              </div>
            </article>
          ))}

          {plans.length === 0 && <p>No plans found. Create your first plan.</p>}
        </section>
      )}

      {editingId && (
        <AdminPlansPlanEditor
          editingId={editingId}
          form={form}
          message={message}
          saving={saving}
          cancelEditing={cancelEditing}
          handleChange={handleChange}
          handleSave={handleSave}
        />
      )}

      {message && !editingId && (
        <p className="admin-plan-message" role="status">
          {message}
        </p>
      )}

      <p className="admin-plans-footer">
        All plan changes are saved in the central MongoDB database.
      </p>
    </main>
  );
}
