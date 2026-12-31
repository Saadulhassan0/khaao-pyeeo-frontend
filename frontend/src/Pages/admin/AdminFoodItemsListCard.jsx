import { Pencil, Trash2, Utensils } from "lucide-react";

export default function AdminFoodItemsListCard({
  items,
  categories,
  deleteId,
  setDeleteId,
  loading,
  handleEdit,
  handleDelete,
}) {
  return (
    <section className="food-item-list-card">
      <div className="food-item-list-heading">
        <div>
          <h2>Food Items</h2>
          <p>View and manage your food items.</p>
        </div>
        <span>{items.length} Items</span>
      </div>

      {loading ? (
        <div className="food-item-empty">
          <p>Loading food items...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="food-item-empty">
          <Utensils size={30} />
          <h3>No Food Items Added Yet</h3>
          <p>Add your first food item using the form above.</p>
        </div>
      ) : (
        <div className="food-item-table-wrapper">
          <table className="food-item-table">
            <thead>
              <tr>
                <th>Food Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const categoryObj =
                  typeof item.category === "object"
                    ? item.category
                    : categories.find((c) => c._id === item.category);
                return (
                  <tr id={"record-" + item._id} key={item._id}>
                    <td>
                      <div className="food-item-name">
                        {item.image ? (
                          <img src={item.image} alt="" />
                        ) : (
                          <div className="food-item-placeholder">
                            <Utensils size={18} />
                          </div>
                        )}
                        <div>
                          <strong>{item.name}</strong>
                          <small>{item.description}</small>
                        </div>
                      </div>
                    </td>
                    <td>{categoryObj?.name || "—"}</td>
                    <td>{item.price == null ? "Plan only" : Number(item.price).toFixed(2)}</td>
                    <td>
                      <span
                        className={`food-item-status ${
                          item.isAvailable ? "available" : "unavailable"
                        }`}
                      >
                        {item.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </td>
                    <td>
                      <div className="food-item-actions">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="food-item-delete"
                          onClick={() => setDeleteId(item._id)}
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      {deleteId === item._id && (
                        <div className="food-item-delete-confirm">
                          <span>Delete this item?</span>
                          <button type="button" onClick={() => handleDelete(item._id)}>
                            Yes
                          </button>
                          <button type="button" onClick={() => setDeleteId(null)}>
                            No
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
