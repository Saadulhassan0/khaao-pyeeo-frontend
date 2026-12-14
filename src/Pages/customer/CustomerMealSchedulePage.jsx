
import { useEffect, useState } from "react";
import { CalendarDays, Clock3 } from "lucide-react";

// Import the shared Customer sidebar.
import CustomerSidebar from "./CustomerSidebar";

// Import shared menu storage and update events.
import {
  getSelectedMenu,
  MENUS_UPDATED_EVENT,
  MENU_SELECTION_UPDATED_EVENT,
} from "../../utils/menuStore";

// Import existing page styles.
import "../../styles/layouts/customer.css";
import "../../styles/layouts/customer-meal-schedule.css";

// Keep the schedule limited to Monday through Friday.
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export default function CustomerMealSchedulePage() {
  // Load the Customer's currently selected active menu.
  const [selectedMenu, setSelectedMenu] = useState(() =>
    getSelectedMenu("customer")
  );

  // Refresh the schedule when menu details or selection changes.
  useEffect(() => {
    function refreshSchedule() {
      setSelectedMenu(getSelectedMenu("customer"));
    }

    window.addEventListener(MENUS_UPDATED_EVENT, refreshSchedule);
    window.addEventListener(MENU_SELECTION_UPDATED_EVENT, refreshSchedule);
    window.addEventListener("storage", refreshSchedule);

    return () => {
      window.removeEventListener(MENUS_UPDATED_EVENT, refreshSchedule);
      window.removeEventListener(MENU_SELECTION_UPDATED_EVENT, refreshSchedule);
      window.removeEventListener("storage", refreshSchedule);
    };
  }, []);

  // Match each weekday to its saved meal assignment.
  function getMealForDay(day) {
    return selectedMenu?.meals?.find((item) => item.day === day)?.meal || "Meal not assigned";
  }

  return (
    <main className="customer-dashboard">
      <CustomerSidebar />

      <section className="customer-dashboard-content customer-schedule-content">
        <header className="customer-welcome">
          <div>
            <h1>Meal Schedule</h1>
            <p>View your selected weekday meals.</p>
          </div>
        </header>

        <section className="schedule-summary">
          <div className="schedule-summary-icon">
            <CalendarDays size={24} />
          </div>

          <div>
            <h2>{selectedMenu ? selectedMenu.name : "Weekly Meal Schedule"}</h2>
            <p>
              {selectedMenu
                ? `${selectedMenu.duration} menu · Monday to Friday`
                : "5 meals per week · Monday to Friday"}
            </p>
          </div>
        </section>

        <section className="schedule-section">
          <div className="schedule-heading">
            <h2>Your Scheduled Meals</h2>
            <span>Weekdays Only</span>
          </div>

          {selectedMenu ? (
            <div className="schedule-table-wrapper">
              <table className="schedule-table">
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Selected Meal</th>
                    <th>Menu</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {weekdays.map((day) => (
                    <tr key={day}>
                      <td>{day}</td>
                      <td>{getMealForDay(day)}</td>
                      <td>{selectedMenu.name}</td>
                      <td>
                        <span className="schedule-status">
                          <Clock3 size={14} />
                          Pending
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="schedule-empty-state">
              <CalendarDays size={30} />
              <h3>No Menu Selected</h3>
              <p>
                Select an available Admin-created menu from Buy More Plans
                to display its weekday meals here.
              </p>
              <a href="/customer/buy-plans">Browse Available Menus</a>
            </div>
          )}

          <p className="schedule-note">
            Delivery dates and delivery status are not confirmed by menu
            selection. They will be shown when schedule details are available.
          </p>
        </section>
      </section>
    </main>
  );
}
