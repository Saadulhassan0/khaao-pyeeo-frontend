
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, CalendarDays } from "lucide-react";
import "../../styles/layouts/admin-menus.css";
import {
  getMenus,
  saveMenus,
} from "../../utils/menuStore";

// The project uses Monday to Friday for its five weekly meals.
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

// Create a fresh form so each new menu starts with empty meal fields.
const createEmptyForm = () => ({
  name: "",
  duration: "Weekly",
  meals: weekdays.map((day) => ({ day, meal: "" })),
});

export default function AdminMenusPage() {
  // Load previously saved menus when the page opens.
  const [menus, setMenus] = useState(() => getMenus());
  const [form, setForm] = useState(createEmptyForm);
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState("");

  // Keep menu data synchronized if another page updates shared storage.
  useEffect(() => {
    const refreshMenus = () => setMenus(getMenus());

    window.addEventListener("storage", refreshMenus);
    return () => window.removeEventListener("storage", refreshMenus);
  }, []);

  // Save menu changes both in React state and localStorage.
  function updateMenus(nextMenus) {
    setMenus(nextMenus);
    const saved = saveMenus(nextMenus);

    if (!saved) {
      setError("Menus could not be saved. Check browser storage.");
    }
  }

  // Reset the form after saving or cancelling an edit.
  function resetForm() {
    setForm(createEmptyForm());
    setEditingId(null);
    setError("");
  }

  // Update one weekday's meal assignment.
  function updateMeal(day, value) {
    setForm((previous) => ({
      ...previous,
      meals: previous.meals.map((item) =>
        item.day === day ? { ...item, meal: value } : item
      ),
    }));
  }

  // Validate and save a new menu or changes to an existing menu.
  function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a menu name.");
      return;
    }

    if (form.meals.some((item) => !item.meal.trim())) {
      setError("Please assign a meal to each weekday.");
      return;
    }

    const menuData = {
      name: form.name.trim(),
      duration: form.duration,
      meals: form.meals.map((item) => ({ ...item })),
    };

    let nextMenus;

    if (editingId) {
      nextMenus = menus.map((menu) =>
        menu.id === editingId ? { ...menu, ...menuData } : menu
      );
    } else {
      nextMenus = [
        ...menus,
        {
          id: `menu-${Date.now()}`,
          ...menuData,
          active: true,
        },
      ];
    }

    updateMenus(nextMenus);
    resetForm();
  }

  // Load a selected menu into the form for editing.
  function startEditing(menu) {
    setEditingId(menu.id);
    setForm({
      name: menu.name,
      duration: menu.duration,
      meals: menu.meals.map((item) => ({ ...item })),
    });
    setError("");
  }

  // Change whether customers and corporate users can see this menu.
  function toggleAvailability(id) {
    const nextMenus = menus.map((menu) =>
      menu.id === id ? { ...menu, active: !menu.active } : menu
    );

    updateMenus(nextMenus);
  }

  // Delete a menu from shared frontend storage.
  function deleteMenu(id) {
    const nextMenus = menus.filter((menu) => menu.id !== id);
    updateMenus(nextMenus);

    if (editingId === id) resetForm();
    setDeleteId(null);
  }

  return (
    <main className="admin-menus-page">
      <header className="admin-menus-header">
        <span>ADMINISTRATION</span>
        <h1>Weekly and Monthly Menu Management</h1>
        <p>Create menus, assign meals to weekdays and manage availability.</p>
      </header>

      <div className="admin-menus-notice">
        <strong>Weekday Schedule</strong>
        <p>Menus use Monday to Friday, with five meal assignments per week.</p>
      </div>

      <section className="admin-menu-form-card">
        <div className="admin-menu-heading">
          <div className="admin-menu-icon">
            <CalendarDays size={21} />
          </div>
          <div>
            <h2>{editingId ? "Edit Menu" : "Create New Menu"}</h2>
            <p>Enter menu details and assign a meal to each weekday.</p>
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
              Menu Duration
              <select
                value={form.duration}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    duration: event.target.value,
                  }))
                }
              >
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </label>
          </div>

          <h3 className="admin-menu-assignment-title">Meal Assignments</h3>

          <div className="admin-menu-day-fields">
            {form.meals.map((item) => (
              <label key={item.day}>
                {item.day} <span>*</span>
                <input
                  value={item.meal}
                  onChange={(event) =>
                    updateMeal(item.day, event.target.value)
                  }
                  placeholder={`Enter ${item.day} meal`}
                />
              </label>
            ))}
          </div>

          {error && <p className="admin-menu-error">{error}</p>}

          <div className="admin-menu-form-actions">
            <button type="submit" className="admin-menu-primary-button">
              <Plus size={17} />
              {editingId ? "Save Menu Changes" : "Create Menu"}
            </button>

            {editingId && (
              <button
                type="button"
                className="admin-menu-cancel-button"
                onClick={resetForm}
              >
                <X size={17} /> Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-menu-list-card">
        <div className="admin-menu-list-heading">
          <div>
            <h2>Created Menus</h2>
            <p>Review and manage your weekly and monthly menus.</p>
          </div>
          <span>{menus.length} Menus</span>
        </div>

        {menus.length === 0 ? (
          <div className="admin-menu-empty">
            <CalendarDays size={30} />
            <h3>No Menus Created Yet</h3>
            <p>Your created menus will appear here.</p>
          </div>
        ) : (
          <div className="admin-menu-table-wrapper">
            <table className="admin-menu-table">
              <thead>
                <tr>
                  <th>Menu Name</th>
                  <th>Duration</th>
                  <th>Meal Assignments</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {menus.map((menu) => (
                  <tr key={menu.id}>
                    <td><strong>{menu.name}</strong></td>
                    <td>{menu.duration}</td>
                    <td>
                      <div className="admin-menu-meal-summary">
                        {menu.meals.map((item) => (
                          <p key={item.day}>
                            <strong>{item.day}:</strong> {item.meal}
                          </p>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`admin-menu-status ${
                          menu.active ? "active" : "inactive"
                        }`}
                      >
                        {menu.active ? "Available" : "Unavailable"}
                      </span>
                    </td>
                    <td>
                      <div className="admin-menu-row-actions">
                        <button
                          type="button"
                          onClick={() => startEditing(menu)}
                        >
                          <Pencil size={15} /> Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleAvailability(menu.id)}
                        >
                          {menu.active ? "Disable" : "Enable"}
                        </button>

                        <button
                          type="button"
                          className="admin-menu-delete-button"
                          onClick={() => setDeleteId(menu.id)}
                          aria-label={`Delete ${menu.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      {deleteId === menu.id && (
                        <div className="admin-menu-delete-confirm">
                          <span>Delete this menu?</span>
                          <button
                            type="button"
                            onClick={() => deleteMenu(menu.id)}
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteId(null)}
                          >
                            No
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="admin-menus-footer">
        Menus are saved in this browser and remain available after refreshing.
      </p>
    </main>
  );
}
