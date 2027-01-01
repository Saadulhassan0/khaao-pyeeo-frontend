import { Search, CalendarDays, Pencil } from "lucide-react";

export default function DeliveryRecords({
  STATUS_OPTIONS,
  deliveries,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  loading,
  editingId,
  editStatus,
  setEditStatus,
  editNotes,
  setEditNotes,
  statuses,
  filtered,
  startEdit,
  cancelEdit,
  saveEdit,
  formatDate,
}) {
  return (
    <section className="delivery-records">
      <div className="delivery-records-top">
        <div>
          <h2>Delivery Records</h2>
          <p>{deliveries.length} total records</p>
        </div>
        <div className="delivery-filters">
          <div className="delivery-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search deliveries..."
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="delivery-empty">
          <p>Loading deliveries...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="delivery-empty">
          <CalendarDays size={34} />
          <h3>No delivery records found</h3>
          <p>
            {deliveries.length === 0
              ? "Generate deliveries or wait for customers to have active subscriptions."
              : "No deliveries match your search or filter."}
          </p>
        </div>
      ) : (
        <div className="delivery-table-wrap">
          <table className="delivery-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Date</th>
                <th>Meal</th>
                <th>Status</th>
                <th>Customer-visible notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const customerName =
                  typeof item.customer === "object" && item.customer
                    ? item.customer.name
                    : item.customer || "—";
                const customerEmail =
                  typeof item.customer === "object" && item.customer ? item.customer.email : "";
                const mealName =
                  typeof item.foodItem === "object" && item.foodItem
                    ? item.mealDescription || item.foodItem.name
                    : item.mealDescription || item.foodItem || "—";

                const isEditing = editingId === item._id;

                return (
                  <tr id={"record-" + item._id} key={item._id}>
                    <td>
                      <strong>{customerName}</strong>
                      {customerEmail && (
                        <>
                          <br />
                          <small>{customerEmail}</small>
                        </>
                      )}
                    </td>
                    <td>{formatDate(item.scheduledDate)}</td>
                    <td>
                      {mealName} × {item.portions || 1}
                    </td>
                    <td>
                      {isEditing ? (
                        <select
                          className="delivery-status-input"
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className={`delivery-status-badge ${item.status || "scheduled"}`}>
                          {item.status || "scheduled"}
                        </span>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          className="delivery-status-input"
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          placeholder="Notes visible to the customer"
                        />
                      ) : (
                        item.deliveryNotes || "—"
                      )}
                    </td>
                    <td>
                      <div className="delivery-row-actions">
                        {isEditing ? (
                          <>
                            <button type="button" onClick={saveEdit} title="Save">
                              Save
                            </button>
                            <button type="button" onClick={cancelEdit} title="Cancel">
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button type="button" title="Edit" onClick={() => startEdit(item)}>
                            <Pencil size={16} />
                          </button>
                        )}
                      </div>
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
