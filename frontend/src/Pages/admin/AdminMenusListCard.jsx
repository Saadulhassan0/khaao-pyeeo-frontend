import { Pencil, Trash2, CalendarDays } from "lucide-react";

export default function AdminMenusListCard({
  menus,
  foodItems,
  deleteId,
  setDeleteId,
  loading,
  startEditing,
  toggleAvailability,
  deleteMenu,
}) {
  return (
    <section className="admin-menu-list-card">
      <div className="admin-menu-list-heading">
        <div>
          <h2>Created Menus</h2>
          <p>Review and manage your weekly and monthly menus.</p>
        </div>
        <span>{menus.length} Menus</span>
      </div>

      {loading ? (
        <div className="admin-menu-empty">
          <p>Loading menus...</p>
        </div>
      ) : menus.length === 0 ? (
        <div className="admin-menu-empty">
          <CalendarDays size={30} />
          <h3>No Menus Created Yet</h3>
          <p>Your created menus will appear here.</p>
        </div>
      ) : (
        <div className="admin-menu-table-wrapper">
          <table className="admin-menu-table">
            <thead>
              <tr>
                <th>Menu Name</th>
                <th>Meal Assignments</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {menus.map((menu) => (
                <tr id={"record-" + menu._id} key={menu._id}>
                  <td>
                    <strong>{menu.name}</strong>
                  </td>
                  <td>
                    <div className="admin-menu-meal-summary">
                      {(menu.mealSchedule || []).map((item) => {
                        const mealName =
                          typeof item.meal === "object" && item.meal
                            ? item.meal.name
                            : foodItems.find((f) => f._id === item.meal)?.name || "Unknown";
                        return (
                          <p key={item.day}>
                            <strong>{item.day}:</strong> {mealName}
                          </p>
                        );
                      })}
                    </div>
                  </td>
                  <td>
                    <span className={`admin-menu-status ${menu.isActive ? "active" : "inactive"}`}>
                      {menu.isActive ? "Available" : "Unavailable"}
                    </span>
                  </td>
                  <td>
                    <div className="admin-menu-row-actions">
                      <button type="button" onClick={() => startEditing(menu)}>
                        <Pencil size={15} /> Edit
                      </button>

                      <button type="button" onClick={() => toggleAvailability(menu)}>
                        {menu.isActive ? "Disable" : "Enable"}
                      </button>

                      <button
                        type="button"
                        className="admin-menu-delete-button"
                        onClick={() => setDeleteId(menu._id)}
                        aria-label={`Delete ${menu.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {deleteId === menu._id && (
                      <div className="admin-menu-delete-confirm">
                        <span>Delete this menu?</span>
                        <button type="button" onClick={() => deleteMenu(menu._id)}>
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
