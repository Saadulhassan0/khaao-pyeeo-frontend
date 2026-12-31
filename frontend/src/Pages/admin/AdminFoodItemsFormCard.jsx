import { Plus, X, Utensils } from "lucide-react";

export default function AdminFoodItemsFormCard({
  categories,
  name,
  setName,
  category,
  setCategory,
  description,
  setDescription,
  price,
  setPrice,
  image,
  imagePreview,
  available,
  setAvailable,
  editingId,
  error,
  resetForm,
  handleImageChange,
  handleSubmit,
}) {
  return (
    <section className="food-item-form-card">
      <div className="food-item-section-heading">
        <div className="food-item-icon">
          <Utensils size={21} />
        </div>
        <div>
          <h2>{editingId ? "Edit Food Item" : "Add New Food Item"}</h2>
          <p>Enter the food item information below.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="food-item-form-grid">
          <label>
            Food Name <span>*</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter food name"
            />
          </label>

          <label>
            Category <span>*</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="">Select a category</option>
              {categories
                .filter((item) => item.isActive || item._id === category)
                .map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
            </select>
          </label>

          <label>
            Price (leave blank for plan only)
            <input
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="Enter price"
            />
          </label>

          <label>
            Food Image
            <input type="file" accept="image/*" onChange={handleImageChange} />
          </label>

          <label className="food-item-description">
            Description <span>*</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Enter food description"
              rows="3"
            />
          </label>
        </div>

        {imagePreview && (
          <div className="food-image-preview">
            <img src={imagePreview} alt="Food item preview" />
            <span>{image?.startsWith("data:") ? "Saved picture" : image}</span>
          </div>
        )}

        <label className="food-availability-control">
          <input
            type="checkbox"
            checked={available}
            onChange={(event) => setAvailable(event.target.checked)}
          />
          Food item is available
        </label>

        {categories.filter((item) => item.isActive).length === 0 && (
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
  );
}
