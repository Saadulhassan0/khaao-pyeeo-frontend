
import { useEffect, useMemo, useState } from "react";
import { Search, Plus, Truck, CalendarDays, Pencil, Trash2, RefreshCw } from "lucide-react";
import { getRecords, addRecord, updateRecord, deleteRecord, DATA_UPDATED_EVENT } from "../../services/dataService";
import { getSelectedMenu } from "../../utils/menuStore";
import "../../styles/layouts/admin-deliveries.css";

// Use local date so delivery generation follows the Admin's calendar day.
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const emptyForm = { customer: "", date: "", meal: "", status: "Pending" };

export default function AdminDeliveriesPage() {
  // Read saved deliveries so records remain available after refresh.
  const [deliveries, setDeliveries] = useState(() => getRecords("deliveries"));
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [generating, setGenerating] = useState(false);

  // Listen for changes made to shared delivery records.
  useEffect(() => {
    const refresh = () => setDeliveries(getRecords("deliveries"));
    window.addEventListener(DATA_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(DATA_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  // Filter records without changing the saved collection.
  const statuses = useMemo(() => [...new Set(deliveries.map(x => x.status).filter(Boolean))], [deliveries]);
  const filtered = deliveries.filter(x =>
    `${x.customer} ${x.meal} ${x.date}`.toLowerCase().includes(search.toLowerCase()) &&
    (statusFilter === "All" || x.status === statusFilter)
  );

  // Save a manual delivery or update the selected record.
  function saveDelivery(e) {
    e.preventDefault();
    const data = { ...form, customer: form.customer.trim(), meal: form.meal.trim() };
    const saved = editingId
      ? updateRecord("deliveries", editingId, data)
      : addRecord("deliveries", data);
    if (!saved) return alert("Unable to save delivery.");
    setDeliveries(getRecords("deliveries"));
    setForm(emptyForm);
    setEditingId(null);
  }

  // Generate one delivery for each eligible subscription, avoiding duplicates.
  function generateToday() {
    if (generating) return;
    setGenerating(true);
    try {
      const date = today();
      const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(new Date());
      if (["Saturday", "Sunday"].includes(weekday)) {
        alert("The current menu schedule supports weekdays only.");
        return;
      }

      const subscriptions = getRecords("subscriptions");
      const bookings = getRecords("bookings");
      let created = 0, skipped = 0, duplicates = 0;

      subscriptions.filter(s =>
        s.status === "Active" && s.startDate && s.endDate &&
        s.startDate <= date && s.endDate >= date
      ).forEach(subscription => {
        // Link the delivery to its original booking and prevent duplicate daily records.
        if (getRecords("deliveries").some(d =>
          d.subscriptionId === subscription.id && d.date === date
        )) {
          duplicates++;
          return;
        }

        const booking = bookings.find(b => b.id === subscription.bookingId);
        if (!booking) { skipped++; return; }

        // Customer and Corporate menus are selected separately in the existing menu store.
        const profile = booking.customerType === "Corporate" ? "corporate" : "customer";
        const menu = getSelectedMenu(profile);
        const meal = menu?.meals?.find(m =>
          String(m.day).toLowerCase() === weekday.toLowerCase()
        )?.meal;

        if (!meal) { skipped++; return; }

        const saved = addRecord("deliveries", {
          subscriptionId: subscription.id,
          bookingId: booking.id,
          bookingReference: booking.reference,
          customer: booking.customer,
          customerEmail: booking.customerEmail || booking.email,
          phone: booking.phone,
          address: booking.address,
          instructions: booking.instructions,
          customerType: booking.customerType,
          date,
          meal,
          menuName: menu.name || "",
          status: "Pending",
        });
        if (saved) created++;
        else skipped++;
      });

      setDeliveries(getRecords("deliveries"));
      alert(`Generation complete.\nCreated: ${created}\nAlready existed: ${duplicates}\nSkipped: ${skipped}`);
    } catch (error) {
      console.error("Delivery generation error:", error);
      alert("Generation failed. Check the browser console.");
    } finally {
      setGenerating(false);
    }
  }

  // Load a delivery into the form so Admin can edit it.
  function editDelivery(item) {
    setForm({ customer: item.customer || "", date: item.date || "", meal: item.meal || "", status: item.status || "Pending" });
    setEditingId(item.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Confirm deletion and save the updated collection.
  function removeDelivery(id) {
    if (!window.confirm("Delete this delivery?")) return;
    if (deleteRecord("deliveries", id)) setDeliveries(getRecords("deliveries"));
    if (editingId === id) { setForm(emptyForm); setEditingId(null); }
  }

  return (
    <div className="admin-deliveries">
      <header className="delivery-heading">
        <div><span className="delivery-eyebrow">ADMIN MANAGEMENT</span><h1>Delivery Management</h1><p>Generate and manage daily deliveries.</p></div>
        <div className="delivery-heading-icon"><Truck size={25} /></div>
      </header>

      {/* Generate deliveries from active subscriptions and saved weekday menus. */}
      <section className="delivery-form">
        <h2>Daily Delivery Generation</h2>
        <p>Creates today's deliveries and skips records already generated.</p>
        <button className="delivery-save" type="button" disabled={generating} onClick={generateToday}>
          <RefreshCw size={17} /> {generating ? "Generating..." : "Generate Today's Deliveries"}
        </button>
      </section>

      {/* Keep manual entry for exceptional deliveries. */}
      <form className="delivery-form" onSubmit={saveDelivery}>
        <h2>{editingId ? "Edit Delivery" : "Add Manual Delivery"}</h2>
        <div className="delivery-form-grid">
          <label>Customer<input name="customer" value={form.customer} onChange={e => setForm({ ...form, customer: e.target.value })} required /></label>
          <label>Date<input type="date" name="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required /></label>
          <label>Meal<input name="meal" value={form.meal} onChange={e => setForm({ ...form, meal: e.target.value })} required /></label>
          <label>Status<input name="status" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} required /></label>
        </div>
        <div className="delivery-form-actions">
          {editingId && <button type="button" className="delivery-cancel" onClick={() => { setForm(emptyForm); setEditingId(null); }}>Cancel</button>}
          <button className="delivery-save" type="submit"><Plus size={17} /> {editingId ? "Save Changes" : "Add Delivery"}</button>
        </div>
      </form>

      {/* Show searchable saved records and allow status updates. */}
      <section className="delivery-records">
        <div className="delivery-records-top">
          <div><h2>Delivery Records</h2><p>{deliveries.length} total records</p></div>
          <div className="delivery-filters">
            <div className="delivery-search"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search deliveries..." /></div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option>All</option>{statuses.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        {!filtered.length ? <div className="delivery-empty"><CalendarDays size={34} /><h3>No delivery records found</h3><p>Generate today's deliveries or add one manually.</p></div> :
          <div className="delivery-table-wrap"><table className="delivery-table">
            <thead><tr><th>Customer</th><th>Date</th><th>Meal</th><th>Delivery Status</th><th>Actions</th></tr></thead>
            <tbody>{filtered.map(item => <tr key={item.id}>
              <td>{item.customer}</td><td>{item.date}</td><td>{item.meal}</td>
              <td><input className="delivery-status-input" value={item.status || ""} onChange={e => { updateRecord("deliveries", item.id, { status: e.target.value }); setDeliveries(getRecords("deliveries")); }} /></td>
              <td><div className="delivery-row-actions">
                <button type="button" title="Edit" onClick={() => editDelivery(item)}><Pencil size={16} /></button>
                <button type="button" title="Delete" onClick={() => removeDelivery(item.id)}><Trash2 size={16} /></button>
              </div></td>
            </tr>)}</tbody>
          </table></div>}
      </section>
    </div>
  );
}
