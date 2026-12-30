import { Plus, X, CalendarDays } from "lucide-react";

export default function AdminMenusFormCard({
  foodItems,
  form,
  setForm,
  editingId,
  error,
  resetForm,
  updateMeal,
  handleSubmit,
}) {
  return (
    <section className="admin-menu-form-card">
      <div className="admin-menu-heading">
        <div className="admin-menu-icon">
          <CalendarDays size={21} />
        </div>
        <div>
          <h2>{editingId ? "Edit Menu" : "Create New Menu"}</h2>
          <p>Enter menu details and assign a food item to each weekday.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="admin-menu-basic-fields">
          <label>
            Menu Name <span>*</span>
            <input
              value={form.name}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  name: event.target.value,
                }))
              }
              placeholder="Enter menu name"
            />
          </label>

          <label>
            Description
            <input
              value={form.description}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  description: event.target.value,
                }))
              }
              placeholder="Optional description"
            />
          </label>
        </div>

        <h3 className="admin-menu-assignment-title">Meal Assignments</h3>

        <div className="admin-menu-day-fields">
          {form.mealSchedule.map((item) => (
            <label key={item.day}>
              {item.day} <span>*</span>
              <select
                value={item.meal}
                onChange={(event) => updateMeal(item.day, event.target.value)}
              >
                <option value="">Select a food item</option>
                {foodItems
                  .filter((food) => food.isAvailable !== false || food._id === item.meal)
                  .map((food) => (
                    <option key={food._id} value={food._id}>
                      {food.name}
                    </option>
                  ))}
              </select>
            </label>
          ))}
        </div>

        {foodItems.length === 0 && (
          <p className="admin-menu-error">Add at least one food item before creating menus.</p>
        )}

        {error && <p className="admin-menu-error">{error}</p>}

        <div className="admin-menu-form-actions">
          <button type="submit" className="admin-menu-primary-button">
            <Plus size={17} />
            {editingId ? "Save Menu Changes" : "Create Menu"}
          </button>

          {editingId && (
            <button type="button" className="admin-menu-cancel-button" onClick={resetForm}>
              <X size={17} /> Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
