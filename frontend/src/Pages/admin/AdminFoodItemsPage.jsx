import { useInitialLoad } from "../../hooks/useInitialLoad";
import AdminFoodItemsFormCard from "./AdminFoodItemsFormCard";
import AdminFoodItemsListCard from "./AdminFoodItemsListCard";
import { useState } from "react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-food-items.css";

export default function AdminFoodItemsPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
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
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      setLoading(true);
      const [foodResult, categoryResult] = await Promise.all([
        apiRequest("/food"),
        apiRequest("/categories"),
      ]);
      setItems(foodResult.items || []);
      setCategories(categoryResult.categories || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load data.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadData);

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

  async function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim() || !category || !description.trim()) {
      setError("Please complete the name, category and description fields.");
      return;
    }

    if (price !== "" && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
      setError("Please enter a valid price.");
      return;
    }

    if (price === "") {
      setError("Price is required.");
      return;
    }

    try {
      setError("");
      const payload = {
        name: name.trim(),
        category,
        description: description.trim(),
        price: Number(price),
        image: imagePreview || image,
        isAvailable: available,
      };

      if (editingId) {
        await apiRequest(`/food/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/food", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      await loadData();
      resetForm();
    } catch (err) {
      setError(err.message || "Unable to save food item.");
    }
  }

  function handleEdit(item) {
    setEditingId(item._id);
    setName(item.name);
    setCategory(typeof item.category === "object" ? item.category?._id || "" : item.category);
    setDescription(item.description || "");
    setPrice(item.price != null ? String(item.price) : "");
    setImage(item.image || "");
    setImagePreview(item.image || "");
    setAvailable(item.isAvailable ?? true);
    setError("");
    setDeleteId(null);
  }

  async function handleDelete(id) {
    try {
      await apiRequest(`/food/${id}`, { method: "DELETE" });
      await loadData();
      if (editingId === id) resetForm();
      setDeleteId(null);
    } catch (err) {
      setError(err.message || "Unable to delete food item.");
    }
  }

  return (
    <main className="admin-food-items-page">
      <header className="food-items-header">
        <span>ADMINISTRATION</span>
        <h1>Food Item Management</h1>
        <p>Add and manage food items available in your menu.</p>
      </header>

      <AdminFoodItemsFormCard
        categories={categories}
        name={name}
        setName={setName}
        category={category}
        setCategory={setCategory}
        description={description}
        setDescription={setDescription}
        price={price}
        setPrice={setPrice}
        image={image}
        imagePreview={imagePreview}
        available={available}
        setAvailable={setAvailable}
        editingId={editingId}
        error={error}
        resetForm={resetForm}
        handleImageChange={handleImageChange}
        handleSubmit={handleSubmit}
      />

      <AdminFoodItemsListCard
        items={items}
        categories={categories}
        deleteId={deleteId}
        setDeleteId={setDeleteId}
        loading={loading}
        handleEdit={handleEdit}
        handleDelete={handleDelete}
      />
    </main>
  );
}
