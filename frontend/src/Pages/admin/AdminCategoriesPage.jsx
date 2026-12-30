import { useInitialLoad } from "../../hooks/useInitialLoad";
import AdminCategoriesListCard from "./AdminCategoriesListCard";
import { useState } from "react";
import { Plus, X, Tags } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-categories.css";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadCategories() {
    try {
      setLoading(true);
      const result = await apiRequest("/categories");
      setCategories(result.categories || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadCategories);

  function resetForm() {
    setCategoryName("");
    setDescription("");
    setEditingId(null);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const name = categoryName.trim();

    if (!name) {
      setError("Please enter a category name.");
      return;
    }

    const duplicate = categories.some(
      (item) => item.name.toLowerCase() === name.toLowerCase() && item._id !== editingId,
    );

    if (duplicate) {
      setError("This category already exists.");
      return;
    }

    try {
      setError("");
      if (editingId) {
        await apiRequest(`/categories/${editingId}`, {
          method: "PUT",
          body: JSON.stringify({
            name,
            description: description.trim(),
          }),
        });
      } else {
        await apiRequest("/categories", {
          method: "POST",
          body: JSON.stringify({
            name,
            description: description.trim(),
          }),
        });
      }
      await loadCategories();
      resetForm();
    } catch (err) {
      setError(err.message || "Unable to save category.");
    }
  }

  function handleEdit(category) {
    setEditingId(category._id);
    setCategoryName(category.name);
    setDescription(category.description || "");
    setError("");
    setDeleteId(null);
  }

  async function handleToggleStatus(category) {
    try {
      await apiRequest(`/categories/${category._id}`, {
        method: "PUT",
        body: JSON.stringify({ isActive: !category.isActive }),
      });
      await loadCategories();
    } catch (err) {
      setError(err.message || "Unable to update category status.");
    }
  }

  async function handleDelete(id) {
    try {
      await apiRequest(`/categories/${id}`, { method: "DELETE" });
      await loadCategories();
      if (editingId === id) resetForm();
      setDeleteId(null);
    } catch (err) {
      setError(err.message || "Unable to delete category.");
    }
  }

  return (
    <main className="admin-categories-page">
      <header className="admin-categories-header">
        <div>
          <span className="admin-categories-eyebrow">ADMINISTRATION</span>
          <h1>Food Category Management</h1>
          <p>Create and manage food categories for the menu.</p>
        </div>
      </header>

      <section className="category-form-card">
        <div className="category-section-heading">
          <div className="category-heading-icon">
            <Tags size={20} />
          </div>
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

      <AdminCategoriesListCard
        categories={categories}
        deleteId={deleteId}
        setDeleteId={setDeleteId}
        loading={loading}
        handleEdit={handleEdit}
        handleToggleStatus={handleToggleStatus}
        handleDelete={handleDelete}
      />
    </main>
  );
}
