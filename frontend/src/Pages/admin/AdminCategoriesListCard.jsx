import { Pencil, Trash2, Tags } from "lucide-react";

export default function AdminCategoriesListCard({
  categories,
  deleteId,
  setDeleteId,
  loading,
  handleEdit,
  handleToggleStatus,
  handleDelete,
}) {
  return (
    <section className="category-list-card">
      <div className="category-list-heading">
        <div>
          <h2>Food Categories</h2>
          <p>Manage your existing categories below.</p>
        </div>
        <span className="category-count">{categories.length} Categories</span>
      </div>

      {loading ? (
        <div className="category-empty-state">
          <p>Loading categories...</p>
        </div>
      ) : categories.length === 0 ? (
        <div className="category-empty-state">
          <div className="category-empty-icon">
            <Tags size={28} />
          </div>
          <h3>No Categories Added Yet</h3>
          <p>Add your first category using the form above.</p>
        </div>
      ) : (
        <div className="category-table-wrapper">
          <table className="category-table">
            <thead>
              <tr>
                <th>Category Name</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr id={"record-" + category._id} key={category._id}>
                  <td className="category-name-cell">{category.name}</td>
                  <td>{category.description || "—"}</td>
                  <td>
                    <span
                      className={`category-status ${category.isActive ? "active" : "inactive"}`}
                    >
                      {category.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <div className="category-row-actions">
                      <button
                        type="button"
                        className="category-edit-button"
                        onClick={() => handleEdit(category)}
                        aria-label={`Edit ${category.name}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="category-toggle-button"
                        onClick={() => handleToggleStatus(category)}
                      >
                        {category.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        className="category-delete-button"
                        onClick={() => setDeleteId(category._id)}
                        aria-label={`Delete ${category.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    {deleteId === category._id && (
                      <div className="category-delete-confirm">
                        <span>Delete this category?</span>
                        <button type="button" onClick={() => handleDelete(category._id)}>
                          Yes
                        </button>
                        <button type="button" onClick={() => setDeleteId(null)}>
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
  );
}
