
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Building2,
  UserCircle,
  ClipboardList,
  CalendarDays,
  Utensils,
  Users,
  MessageSquare,
  ArrowRight,
  LogOut,
  CheckCircle2,
} from "lucide-react";

// Import the shared plan catalogue and its update event.
import { getSavedPlans, PLANS_UPDATED_EVENT } from "../../utils/planStore";

// Import the existing authentication hook.
import { useAuth } from "../../context/AuthContext";

// Display food names and their saved Admin-uploaded photos.
import CorporateMealDisplay from "./CorporateMealDisplay";

// Import shared menu storage.
import {
  getMenus,
  getSelectedMenu,
  saveSelectedMenu,
  MENUS_UPDATED_EVENT,
  MENU_SELECTION_UPDATED_EVENT,
} from "../../utils/menuStore";

// Import existing dashboard styles.
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import "../../styles/layouts/corporate-buy-plans.css";

// Keep corporate navigation consistent across corporate pages.
const navigation = [
  { label: "Dashboard", path: "/corporate", icon: Building2 },
  { label: "Company Profile", path: "/corporate/profile", icon: UserCircle },
  {
    label: "Corporate Subscription",
    path: "/corporate/subscription",
    icon: ClipboardList,
  },
  {
    label: "Corporate Schedule",
    path: "/corporate/schedule",
    icon: CalendarDays,
  },
  { label: "Buy Plans", path: "/corporate/buy-plans", icon: Utensils },
  { label: "Customization", path: "/corporate/customize", icon: Users },
  { label: "Complaints", path: "/corporate/complaints", icon: MessageSquare },
];


export default function CorporateBuyPlansPage() {
  // Load active predefined plans from the shared Admin catalogue.
  const [plans, setPlans] = useState(() => getSavedPlans().filter((plan) => plan.active !== false));

  // Store company headcount as text for editable input.
  const [headcount, setHeadcount] = useState("3");

  // Load active Admin-created menus and the Corporate selection.
  const [menus, setMenus] = useState(() =>
    getMenus().filter((menu) => menu.active === true)
  );
  const [selectedMenu, setSelectedMenu] = useState(() =>
    getSelectedMenu("corporate")
  );

  const navigate = useNavigate();
  const { logout } = useAuth();

  // Validate whole-number headcount of at least three people.
  const validHeadcount =
    Number.isInteger(Number(headcount)) &&
    headcount.trim() !== "" &&
    Number(headcount) >= 3;

  // Refresh menus if Admin updates their availability or details.
  useEffect(() => {
    function refreshMenus() {
      setPlans(getSavedPlans().filter((plan) => plan.active !== false));
      setMenus(getMenus().filter((menu) => menu.active === true));
      setSelectedMenu(getSelectedMenu("corporate"));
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

  // Save a menu selection for the Corporate profile.
  function handleSelectMenu(menu) {
    if (!validHeadcount) {
      alert("Please enter a whole number of at least 3 people.");
      return;
    }

    const saved = saveSelectedMenu("corporate", menu.id);

    if (saved) {
      setSelectedMenu(menu);
    } else {
      alert("Unable to save your menu selection. Please try again.");
    }
  }

  // End the current login session and return to Login.
  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="customer-dashboard corporate-dashboard">
      <aside className="customer-sidebar">
        <Link to="/corporate" className="customer-brand">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO" />
        </Link>

        <nav className="customer-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/corporate"}
                className={({ isActive }) =>
                  `customer-nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <button
          type="button"
          className="customer-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="customer-dashboard-content">
        <header className="corporate-buy-header">
          <span>CORPORATE ACCOUNT</span>
          <h1>Buy Plans</h1>
          <p>Choose a meal subscription for your company.</p>
        </header>

        {/* Preserve the existing company headcount requirement. */}
        <section className="corporate-headcount-card">
          <div className="corporate-headcount-icon">
            <Users size={25} />
          </div>

          <div className="corporate-headcount-field">
            <label htmlFor="corporate-headcount">Company Headcount</label>
            <input
              id="corporate-headcount"
              type="number"
              min="3"
              step="1"
              value={headcount}
              onChange={(event) => setHeadcount(event.target.value)}
            />

            <small>Minimum requirement: 3 people.</small>

            {!validHeadcount && (
              <small className="corporate-headcount-error">
                Please enter a whole number of at least 3.
              </small>
            )}
          </div>
        </section>

        {/* Show the active plans configured by Admin. */}
        <section className="corporate-buy-section">
          <h2>Predefined Plans</h2>
          <p className="corporate-buy-intro">
            Select a package to view its details and subscription options.
          </p>

          <div className="corporate-plan-grid">
            {plans.map((plan) => (
              <article className="corporate-buy-plan-card" key={plan.id}>
                <div className="corporate-buy-plan-icon">
                  <Utensils size={27} />
                </div>

                <h3>{plan.name} Plan</h3>
                <p>{plan.description || plan.features || "Explore this meal plan."}</p>

                <div className="corporate-buy-price">
                  <span>Corporate pricing</span>
                  <strong>To be confirmed</strong>
                </div>

                <Link
                  to={validHeadcount ? `/plans/${plan.id}` : "#"}
                  state={{ headcount: Number(headcount) }}
                  onClick={(event) => {
                    if (!validHeadcount) event.preventDefault();
                  }}
                  className={`corporate-buy-button ${
                    !validHeadcount ? "disabled" : ""
                  }`}
                  aria-disabled={!validHeadcount}
                >
                  View Plan Details <ArrowRight size={17} />
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* Display active menus created by the Admin. */}
        <section className="corporate-buy-section">
          <h2>Menus Created by Admin</h2>
          <p className="corporate-buy-intro">
            Select an available menu for your company's weekday schedule.
          </p>

          {menus.length === 0 ? (
            <p>No additional menus are currently available.</p>
          ) : (
            <div className="corporate-plan-grid">
              {menus.map((menu) => {
                const isSelected = selectedMenu?.id === menu.id;

                return (
                  <article className="corporate-buy-plan-card" key={menu.id}>
                    <div className="corporate-buy-plan-icon">
                      <CalendarDays size={27} />
                    </div>

                    <h3>{menu.name}</h3>
                    <p>{menu.duration} Menu</p>

                    {/* Show each weekday meal with its matching Admin-uploaded image. */}
<div className="corporate-menu-meal-list">
  {menu.meals.map((item) => (
    <CorporateMealDisplay
      key={item.day}
      day={item.day}
      meal={item.meal}
    />
  ))}
</div>

                    <button
                      type="button"
                      className={`corporate-buy-button ${
                        !validHeadcount ? "disabled" : ""
                      }`}
                      disabled={!validHeadcount}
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
                  </article>
                );
              })}
            </div>
          )}

          {selectedMenu && (
            <p>
              Selected menu: <strong>{selectedMenu.name}</strong>. View it in
              {" "}
              <Link to="/corporate/schedule">Corporate Schedule</Link>.
            </p>
          )}
        </section>

        {/* Keep Corporate Customization as a separate option. */}
        <section className="corporate-custom-plan-card">
          <div>
            <span className="corporate-custom-label">
              INDEPENDENT SUBSCRIPTION OPTION
            </span>

            <h2>Customization</h2>
            <h3>Build Your Own Meal Subscription</h3>

            <p>
              Choose meals independently from the predefined packages and
              create a custom subscription for your company.
            </p>

            <strong>Corporate pricing: To be confirmed</strong>
          </div>

          <Link
            to={validHeadcount ? "/corporate/customize" : "#"}
            state={{ headcount: Number(headcount) }}
            onClick={(event) => {
              if (!validHeadcount) event.preventDefault();
            }}
            className={`corporate-buy-button ${
              !validHeadcount ? "disabled" : ""
            }`}
            aria-disabled={!validHeadcount}
          >
            Build Your Own <ArrowRight size={17} />
          </Link>
        </section>
      </main>
    </div>
  );
}
