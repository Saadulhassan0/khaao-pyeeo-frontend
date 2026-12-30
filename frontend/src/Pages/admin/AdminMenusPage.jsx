import { useInitialLoad } from "../../hooks/useInitialLoad";
import AdminMenusFormCard from "./AdminMenusFormCard";
import AdminMenusListCard from "./AdminMenusListCard";
import { useState } from "react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-menus.css";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function createEmptyForm() {
  return {
    name: "",
    description: "",
    isActive: true,
    mealSchedule: weekdays.map((day) => ({ day, meal: "" })),
  };
}

export default function AdminMenusPage() {
  const [menus, setMenus] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [form, setForm] = useState(createEmptyForm);
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      setLoading(true);
      const [menuResult, foodResult] = await Promise.all([
        apiRequest("/menus/admin"),
        apiRequest("/food"),
      ]);
      setMenus(menuResult.menus || []);
      setFoodItems(foodResult.items || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load data.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadData);

  function resetForm() {
    setForm(createEmptyForm());
    setEditingId(null);
    setError("");
  }

  function updateMeal(day, mealId) {
    setForm((previous) => ({
      ...previous,
      mealSchedule: previous.mealSchedule.map((item) =>
        item.day === day ? { ...item, meal: mealId } : item,
      ),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a menu name.");
      return;
    }

    const missingMeal = form.mealSchedule.some((item) => !item.meal);
    if (missingMeal) {
      setError("Please assign a food item to each weekday.");
      return;
    }

    try {
      setError("");
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        isActive: form.isActive,
        mealSchedule: form.mealSchedule.map((item) => ({
          day: item.day,
          meal: item.meal,
        })),
      };

      if (editingId) {
        await apiRequest(`/menus/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/menus", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      await loadData();
      resetForm();
    } catch (err) {
      setError(err.message || "Unable to save menu.");
    }
  }

  function startEditing(menu) {
    setEditingId(menu._id);
    setForm({
      name: menu.name || "",
      description: menu.description || "",
      isActive: menu.isActive !== false,
      mealSchedule: weekdays.map((day) => {
        const existing = (menu.mealSchedule || []).find((entry) => entry.day === day);
        const mealId =
          existing?.meal && typeof existing.meal === "object"
            ? existing.meal._id
            : existing?.meal || "";
        return { day, meal: mealId };
      }),
    });
    setError("");
    setDeleteId(null);
  }

  async function toggleAvailability(menu) {
    try {
      await apiRequest(`/menus/${menu._id}`, {
        method: "PUT",
        body: JSON.stringify({ isActive: !menu.isActive }),
      });
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to update menu status.");
    }
  }

  async function deleteMenu(id) {
    try {
      await apiRequest(`/menus/${id}`, { method: "DELETE" });
      await loadData();
      if (editingId === id) resetForm();
      setDeleteId(null);
    } catch (err) {
      setError(err.message || "Unable to delete menu.");
    }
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

      <AdminMenusFormCard
        foodItems={foodItems}
        form={form}
        setForm={setForm}
        editingId={editingId}
        error={error}
        resetForm={resetForm}
        updateMeal={updateMeal}
        handleSubmit={handleSubmit}
      />

      <AdminMenusListCard
        menus={menus}
        foodItems={foodItems}
        deleteId={deleteId}
        setDeleteId={setDeleteId}
        loading={loading}
        startEditing={startEditing}
        toggleAvailability={toggleAvailability}
        deleteMenu={deleteMenu}
      />

      <p className="admin-menus-footer">
        Menus are stored in MongoDB and remain available across browsers.
      </p>
    </main>
  );
}
