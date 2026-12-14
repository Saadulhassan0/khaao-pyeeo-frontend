
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Utensils } from "lucide-react";
import {
  getCategories,
  getFoodItems,
  saveFoodItems,
  CATALOG_UPDATED_EVENT,
} from "../../utils/catalogStore";
import "../../styles/layouts/admin-food-items.css";

export default function AdminFoodItemsPage() {
  // Load saved food items and categories from browser storage.
  const [items, setItems] = useState(getFoodItems);
  const [categories, setCategories] = useState(getCategories);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [available, setAvailable] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState("");

  // Keep category and item lists synchronized across admin pages.
  useEffect(() => {
    function refreshCatalog() {
      setCategories(getCategories());
      setItems(getFoodItems());
    }

    window.addEventListener(CATALOG_UPDATED_EVENT, refreshCatalog);
    window.addEventListener("storage", refreshCatalog);

    return () => {
      window.removeEventListener(CATALOG_UPDATED_EVENT, refreshCatalog);
      window.removeEventListener("storage", refreshCatalog);
    };
  }, []);

  // Reset all fields after adding, editing, or cancelling.
  function resetForm() {
    setName("");
    setCategory("");
    setDescription("");
    setPrice("");
    setImage("");
    setImagePreview("");
    setAvailable(true);
    setEditingId(null);
    setError("");
  }

  // Read the selected image into browser storage as a data URL.
  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 1000000) {
      setError("Please select an image smaller than 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImage(file.name);
      setImagePreview(reader.result);
      setError("");
    };
    reader.onerror = () => setError("Unable to read the selected image.");
    reader.readAsDataURL(file);
  }

  // Validate and save the new or edited food item.
  function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim() || !category || !description.trim()) {
      setError("Please complete the name, category and description fields.");
      return;
    }

    if (price !== "" && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
      setError("Please enter a valid price.");
      return;
    }

    const itemData = {
      name: name.trim(),
      category,
      description: description.trim(),
      price: price === "" ? "" : Number(price),
      image,
      imagePreview,
      available,
    };

    const updated = editingId
      ? items.map((item) => item.id === editingId ? { ...item, ...itemData } : item)
      : [...items, { id: `food-${Date.now()}`, ...itemData }];

    saveFoodItems(updated);
    setItems(updated);
    resetForm();
  }

  // Load a selected item into the editor.
  function handleEdit(item) {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setDescription(item.description);
    setPrice(item.price === "" ? "" : String(item.price));
    setImage(item.image || "");
    setImagePreview(item.imagePreview || "");
    setAvailable(item.available);
    setError("");
    setDeleteId(null);
  }

  // Delete a food item from the saved collection.
  function handleDelete(id) {
    const updated = items.filter((item) => item.id !== id);
    saveFoodItems(updated);
    setItems(updated);
    if (editingId === id) resetForm();
    setDeleteId(null);
  }

  return (
    <main className="admin-food-items-page">
      {/* Display the food item management heading. */}
      <header className="food-items-header">
        <span>ADMINISTRATION</span>
        <h1>Food Item Management</h1>
        <p>Add and manage food items available in your menu.</p>
      </header>

      {/* Provide fields for creating and editing food items. */}
      <section className="food-item-form-card">
        <div className="food-item-section-heading">
          <div className="food-item-icon"><Utensils size={21} /></div>
          <div>
            <h2>{editingId ? "Edit Food Item" : "Add New Food Item"}</h2>
            <p>Enter the food item information below.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="food-item-form-grid">
            <label>
              Food Name <span>*</span>
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter food name" />
            </label>

            <label>
              Category <span>*</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">Select a category</option>
                {categories.filter((item) => item.active || item.id === category).map((item) => (
                  <option key={item.id} value={item.name}>{item.name}</option>
                ))}
              </select>
            </label>

            <label>
              Price (optional)
              <input type="number" min="0" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="Enter price if applicable" />
            </label>

            <label>
              Food Image
              <input type="file" accept="image/*" onChange={handleImageChange} />
            </label>

            <label className="food-item-description">
              Description <span>*</span>
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Enter food description" rows="3" />
            </label>
          </div>

          {imagePreview && (
            <div className="food-image-preview">
              <img src={imagePreview} alt="Food item preview" />
              <span>{image}</span>
            </div>
          )}

          <label className="food-availability-control">
            <input type="checkbox" checked={available} onChange={(event) => setAvailable(event.target.checked)} />
            Food item is available
          </label>

          {categories.filter((item) => item.active).length === 0 && (
            <p className="food-item-error">Add and activate a category before creating food items.</p>
          )}

          {error && <p className="food-item-error">{error}</p>}

          <div className="food-item-form-actions">
            <button type="submit" className="food-item-primary-button">
              <Plus size={17} />
              {editingId ? "Save Changes" : "Add Food Item"}
            </button>
            {editingId && (
              <button type="button" className="food-item-cancel-button" onClick={resetForm}>
                <X size={17} /> Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* List saved food items with edit and delete actions. */}
      <section className="food-item-list-card">
        <div className="food-item-list-heading">
          <div>
            <h2>Food Items</h2>
            <p>View and manage your food items.</p>
          </div>
          <span>{items.length} Items</span>
        </div>

        {items.length === 0 ? (
          <div className="food-item-empty">
            <Utensils size={30} />
            <h3>No Food Items Added Yet</h3>
            <p>Add your first food item using the form above.</p>
          </div>
        ) : (
          <div className="food-item-table-wrapper">
            <table className="food-item-table">
              <thead>
                <tr><th>Food Item</th><th>Category</th><th>Price</th><th>Availability</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="food-item-name">
                        {item.imagePreview ? <img src={item.imagePreview} alt="" /> : <div className="food-item-placeholder"><Utensils size={18} /></div>}
                        <div><strong>{item.name}</strong><small>{item.description}</small></div>
                      </div>
                    </td>
                    <td>{item.category}</td>
                    <td>{item.price === "" ? "—" : Number(item.price).toFixed(2)}</td>
                    <td>
                      <span className={`food-item-status ${item.available ? "available" : "unavailable"}`}>
                        {item.available ? "Available" : "Unavailable"}
                      </span>
                    </td>
                    <td>
                      <div className="food-item-actions">
                        <button type="button" onClick={() => handleEdit(item)} aria-label={`Edit ${item.name}`}><Pencil size={16} /></button>
                        <button type="button" className="food-item-delete" onClick={() => setDeleteId(item.id)} aria-label={`Delete ${item.name}`}><Trash2 size={16} /></button>
                      </div>
                      {deleteId === item.id && (
                        <div className="food-item-delete-confirm">
                          <span>Delete this item?</span>
                          <button type="button" onClick={() => handleDelete(item.id)}>Yes</button>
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
