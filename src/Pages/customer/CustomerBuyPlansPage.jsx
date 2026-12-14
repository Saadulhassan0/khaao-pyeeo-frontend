
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Utensils,
  Sparkles,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";

// Import the shared plan catalogue and its update event.
import { getSavedPlans, PLANS_UPDATED_EVENT } from "../../utils/planStore";

// Import the shared customer sidebar.
import CustomerSidebar from "./CustomerSidebar";

// Import shared menu storage.
import {
  getMenus,
  saveSelectedMenu,
  MENUS_UPDATED_EVENT,
  MENU_SELECTION_UPDATED_EVENT,
  getSelectedMenu,
} from "../../utils/menuStore";

// Import existing page styles.
import "../../styles/layouts/customer.css";
import "../../styles/layouts/customer-buy-plans.css";


export default function CustomerBuyPlansPage() {
  // Load active predefined plans from the same store used by Admin.
  const [plans, setPlans] = useState(() => getSavedPlans().filter((plan) => plan.active !== false));

  // Load active Admin-created menus from shared browser storage.
  const [menus, setMenus] = useState(() =>
    getMenus().filter((menu) => menu.active === true)
  );

  // Track the menu currently selected by this Customer profile.
  const [selectedMenu, setSelectedMenu] = useState(() =>
    getSelectedMenu("customer")
  );

  // Refresh menu cards when Admin changes menu availability or details.
  useEffect(() => {
    function refreshMenus() {
      setPlans(getSavedPlans().filter((plan) => plan.active !== false));
      setMenus(getMenus().filter((menu) => menu.active === true));
      setSelectedMenu(getSelectedMenu("customer"));
    }

    window.addEventListener(PLANS_UPDATED_EVENT, refreshMenus);
    window.addEventListener(MENUS_UPDATED_EVENT, refreshMenus);
    window.addEventListener(MENU_SELECTION_UPDATED_EVENT, refreshMenus);
    window.addEventListener("storage", refreshMenus);

    return () => {
      window.removeEventListener(PLANS_UPDATED_EVENT, refreshMenus);
      window.removeEventListener(MENUS_UPDATED_EVENT, refreshMenus);
      window.removeEventListener(MENU_SELECTION_UPDATED_EVENT, refreshMenus);
      window.removeEventListener("storage", refreshMenus);
    };
  }, []);

  // Save the selected menu for the Customer profile.
  function handleSelectMenu(menu) {
    const saved = saveSelectedMenu("customer", menu.id);

    if (saved) {
      setSelectedMenu(menu);
    } else {
      alert("Unable to save your menu selection. Please try again.");
    }
  }

  return (
    <main className="customer-dashboard">
      <CustomerSidebar />

      <section className="customer-dashboard-content customer-buy-plans-content">
        <header className="customer-welcome">
          <div>
            <h1>Buy More Plans</h1>
            <p>Explore our meal subscriptions and choose your next plan.</p>
          </div>
        </header>

        {/* Display all active plans maintained by Admin. */}
        <section className="buy-plans-section">
          <div className="buy-plans-heading">
            <h2>Predefined Meal Plans</h2>
            <p>Choose from our available subscription packages.</p>
          </div>

          <div className="buy-plans-grid">
            {plans.map((plan) => (
              <article className="buy-plan-card" key={plan.id}>
                <img src="/images/basic-plan-food.jpg" alt={`${plan.name} meal plan`} />

                <div className="buy-plan-information">
                  <h3>{plan.name} Plan</h3>
                  <p>{plan.description || plan.features || "Explore this meal plan."}</p>

                  <Link to={`/plans/${plan.id}`} className="buy-plan-button">
                    View Plan Details
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Show active menus created by the Admin. */}
        <section className="buy-plans-section">
          <div className="buy-plans-heading">
            <h2>Menus Created by Admin</h2>
            <p>Choose from the currently available weekly or monthly menus.</p>
          </div>

          {menus.length === 0 ? (
            <p>No additional menus are currently available.</p>
          ) : (
            <div className="buy-plans-grid">
              {menus.map((menu) => {
                const isSelected = selectedMenu?.id === menu.id;

                return (
                  <article className="buy-plan-card" key={menu.id}>
                    <div className="buy-plan-information">
                      <CalendarDays size={25} />
                      <h3>{menu.name}</h3>
                      <p>{menu.duration} Menu</p>

                      <div>
                        {menu.meals.map((item) => (
                          <p key={item.day}>
                            <strong>{item.day}:</strong> {item.meal}
                          </p>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="buy-plan-button"
                        onClick={() => handleSelectMenu(menu)}
                      >
                        {isSelected ? (
                          <>
                            <CheckCircle2 size={17} />
                            Selected Menu
                          </>
                        ) : (
                          <>
                            Select This Menu
                            <ArrowRight size={17} />
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {selectedMenu && (
            <p className="schedule-note">
              Your selected menu is <strong>{selectedMenu.name}</strong>.
              You can view its weekday meals in Meal Schedule.
              {" "}
              <Link to="/customer/schedule">Open Meal Schedule</Link>
            </p>
          )}
        </section>

        {/* Keep customization separate from predefined and Admin-created menus. */}
        <section className="custom-subscription-card">
          <div className="custom-subscription-icon">
            <Sparkles size={25} />
          </div>

          <div className="custom-subscription-information">
            <h2>Customization</h2>
            <h3>Build Your Own Meal Subscription</h3>
            <p>
              Choose your own meals from our available menu options
              and create a subscription that matches your preferences.
            </p>

            <Link to="/customize" className="custom-subscription-button">
              <Utensils size={17} />
              Build Your Own
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </section>
    </main>
  );
}
