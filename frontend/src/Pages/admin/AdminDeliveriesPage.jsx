import { useInitialLoad } from "../../hooks/useInitialLoad";
import DeliveryRecords from "./DeliveryRecords";
import { useMemo, useState } from "react";
import { Truck, RefreshCw } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-deliveries.css";

const STATUS_OPTIONS = ["scheduled", "preparing", "out_for_delivery", "delivered", "cancelled"];

function todayIso() {
  return new Date(Date.now() + 18000000).toISOString().slice(0, 10);
}
export default function AdminDeliveriesPage() {
  const [deliveries, setDeliveries] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [generateDate, setGenerateDate] = useState(todayIso());
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editStatus, setEditStatus] = useState("");
  const [editNotes, setEditNotes] = useState("");

  async function loadDeliveries(background = false) {
    try {
      if (background !== true) setLoading(true);
      const result = await apiRequest("/deliveries");
      setDeliveries(result.data || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load deliveries.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadDeliveries, true);

  const statuses = useMemo(
    () => [...new Set(deliveries.map((d) => d.status).filter(Boolean))],
    [deliveries],
  );

  const filtered = useMemo(() => {
    return deliveries.filter((d) => {
      const customerName =
        typeof d.customer === "object" && d.customer ? d.customer.name : d.customer || "";
      const customerEmail = typeof d.customer === "object" && d.customer ? d.customer.email : "";
      const mealName = typeof d.foodItem === "object" && d.foodItem ? d.foodItem.name : "";

      const text = [customerName, customerEmail, mealName, d.deliveryAddress]
        .join(" ")
        .toLowerCase();

      const matchesSearch = text.includes(search.toLowerCase());
      const matchesStatus = statusFilter === "All" || d.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [deliveries, search, statusFilter]);

  async function generateForDate() {
    if (!generateDate) {
      setError("Select a date to generate deliveries.");
      return;
    }

    setGenerating(true);
    setError("");
    setMessage("");

    try {
      const result = await apiRequest("/deliveries/generate", {
        method: "POST",
        body: JSON.stringify({ date: generateDate }),
      });

      const { created, skipped, duplicates } = result.data || {};
      setMessage(
        `Generation complete. Created: ${created ?? 0}, Already existed: ${duplicates ?? 0}, Skipped: ${skipped ?? 0}`,
      );
      await loadDeliveries();
    } catch (err) {
      setError(err.message || "Unable to generate deliveries.");
    } finally {
      setGenerating(false);
    }
  }

  function startEdit(delivery) {
    setEditingId(delivery._id);
    setEditStatus(delivery.status || "scheduled");
    setEditNotes(delivery.deliveryNotes || "");
    setError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditStatus("");
    setEditNotes("");
  }

  async function saveEdit() {
    try {
      await apiRequest(`/deliveries/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: editStatus,
          deliveryNotes: editNotes,
        }),
      });
      cancelEdit();
      await loadDeliveries();
    } catch (err) {
      setError(err.message || "Unable to save delivery.");
    }
  }

  function formatDate(dateString) {
    if (!dateString) return "—";
    try {
      return new Date(dateString).toLocaleDateString("en-PK", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateString;
    }
  }

  return (
    <div className="admin-deliveries">
      <header className="delivery-heading">
        <div>
          <span className="delivery-eyebrow">ADMIN MANAGEMENT</span>
          <h1>Delivery Management</h1>
          <p>Generate and manage daily deliveries from active subscriptions.</p>
        </div>
        <div className="delivery-heading-icon">
          <Truck size={25} />
        </div>
      </header>

      <section className="delivery-form">
        <h2>Daily Delivery Generation</h2>
        <p>
          Creates deliveries for all active subscriptions on the selected date. Weekdays only
          (Monday–Friday).
        </p>
        <div className="delivery-form-grid">
          <label>
            Date
            <input
              type="date"
              value={generateDate}
              onChange={(event) => setGenerateDate(event.target.value)}
            />
          </label>
        </div>
        <div className="delivery-form-actions">
          <button
            className="delivery-save"
            type="button"
            disabled={generating}
            onClick={generateForDate}
          >
            <RefreshCw size={17} />
            {generating ? "Generating..." : "Generate Deliveries"}
          </button>
        </div>
        {message && <p className="delivery-message">{message}</p>}
        {error && <p className="delivery-error">{error}</p>}
      </section>

      <DeliveryRecords
        STATUS_OPTIONS={STATUS_OPTIONS}
        deliveries={deliveries}
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        loading={loading}
        editingId={editingId}
        editStatus={editStatus}
        setEditStatus={setEditStatus}
        editNotes={editNotes}
        setEditNotes={setEditNotes}
        statuses={statuses}
        filtered={filtered}
        startEdit={startEdit}
        cancelEdit={cancelEdit}
        saveEdit={saveEdit}
        formatDate={formatDate}
      />
    </div>
  );
}
