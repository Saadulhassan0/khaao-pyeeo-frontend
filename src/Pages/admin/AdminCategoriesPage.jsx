
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Tags } from "lucide-react";
import {
  getCategories,
  saveCategories,
  CATALOG_UPDATED_EVENT,
} from "../../utils/catalogStore";
import "../../styles/layouts/admin-categories.css";

export default function AdminCategoriesPage() {
  // Load categories saved in browser storage.
  const [categories, setCategories] = useState(getCategories);
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  // Refresh categories when another catalog page changes them.
  useEffect(() => {
    const refresh = () => setCategories(getCategories());
    window.addEventListener(CATALOG_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);

    return () => {
      window.removeEventListener(CATALOG_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  // Reset the category form after saving or cancelling.
  function resetForm() {
    setCategoryName("");
    setDescription("");
    setEditingId(null);
    setError("");
  }

  // Add a new category or update the selected category.
  function handleSubmit(event) {
    event.preventDefault();
    const name = categoryName.trim();

    if (!name) {
      setError("Please enter a category name.");
      return;
    }

    const duplicate = categories.some(
      (item) =>
        item.name.toLowerCase() === name.toLowerCase() &&
        item.id !== editingId
    );

    if (duplicate) {
      setError("This category already exists.");
      return;
    }

    const updated = editingId
      ? categories.map((item) =>
          item.id === editingId
            ? { ...item, name, description: description.trim() }
            : item
        )
      : [
          ...categories,
          {
            id: `category-${Date.now()}`,
            name,
            description: description.trim(),
            active: true,
          },
        ];

    saveCategories(updated);
    setCategories(updated);
    resetForm();
  }

  // Load an existing category into the edit form.
  function handleEdit(category) {
    setEditingId(category.id);
    setCategoryName(category.name);
    setDescription(category.description || "");
    setError("");
    setDeleteId(null);
  }

  // Toggle category availability without deleting its information.
  function handleToggleStatus(id) {
    const updated = categories.map((item) =>
      item.id === id ? { ...item, active: !item.active } : item
    );
    saveCategories(updated);
    setCategories(updated);
  }

  // Delete the selected category from browser storage.
  function handleDelete(id) {
    const updated = categories.filter((item) => item.id !== id);
    saveCategories(updated);
    setCategories(updated);
    if (editingId === id) resetForm();
    setDeleteId(null);
  }

  return (
    <main className="admin-categories-page">
      {/* Show the category management page heading. */}
      <header className="admin-categories-header">
        <div>
          <span className="admin-categories-eyebrow">ADMINISTRATION</span>
          <h1>Food Category Management</h1>
          <p>Create and manage food categories for the menu.</p>
        </div>
      </header>

      {/* Provide the category creation and editing form. */}
      <section className="category-form-card">
        <div className="category-section-heading">
          <div className="category-heading-icon"><Tags size={20} /></div>
          <div>
            <h2>{editingId ? "Edit Category" : "Add New Category"}</h2>
            <p>Enter the details to create a food category.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="category-form">
          <div className="category-form-fields">
            <label>
              Category Name <span>*</span>
              <input
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
                placeholder="Enter category name"
              />
            </label>
            <label>
              Description
              <input
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Enter a short description (optional)"
              />
            </label>
          </div>

          {error && <p className="category-form-error">{error}</p>}

          <div className="category-form-actions">
            <button type="submit" className="category-primary-button">
              <Plus size={17} />
              {editingId ? "Save Changes" : "Add Category"}
            </button>
            {editingId && (
              <button type="button" className="category-cancel-button" onClick={resetForm}>
                <X size={17} /> Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* List saved categories and their available actions. */}
      <section className="category-list-card">
        <div className="category-list-heading">
          <div>
            <h2>Food Categories</h2>
            <p>Manage your existing categories below.</p>
          </div>
          <span className="category-count">{categories.length} Categories</span>
        </div>

        {categories.length === 0 ? (
          <div className="category-empty-state">
            <div className="category-empty-icon"><Tags size={28} /></div>
            <h3>No Categories Added Yet</h3>
            <p>Add your first category using the form above.</p>
          </div>
        ) : (
          <div className="category-table-wrapper">
            <table className="category-table">
              <thead>
                <tr><th>Category Name</th><th>Description</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td className="category-name-cell">{category.name}</td>
                    <td>{category.description || "—"}</td>
                    <td>
                      <span className={`category-status ${category.active ? "active" : "inactive"}`}>
                        {category.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="category-row-actions">
                        <button type="button" className="category-edit-button" onClick={() => handleEdit(category)} aria-label={`Edit ${category.name}`}>
                          <Pencil size={16} />
                        </button>
                        <button type="button" className="category-toggle-button" onClick={() => handleToggleStatus(category.id)}>
                          {category.active ? "Deactivate" : "Activate"}
                        </button>
                        <button type="button" className="category-delete-button" onClick={() => setDeleteId(category.id)} aria-label={`Delete ${category.name}`}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                      {deleteId === category.id && (
                        <div className="category-delete-confirm">
                          <span>Delete this category?</span>
                          <button type="button" onClick={() => handleDelete(category.id)}>Yes</button>
                          <button type="button" onClick={() => setDeleteId(null)}>No</button>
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
    </main>
  );
}
