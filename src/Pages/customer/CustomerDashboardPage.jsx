
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  CalendarDays,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import CustomerSidebar from "./CustomerSidebar";
import "../../styles/layouts/customer.css";

// Dashboard summary data for the frontend prototype.
const dashboardStats = [
  { title: "My Plan", value: "Weekly Plan", icon: CalendarDays },
  { title: "My Orders", value: "3", icon: ShoppingBag },
  { title: "Next Delivery", value: "Monday", icon: CalendarDays },
];

// Current plan information displayed on the dashboard.
const currentPlan = {
  name: "Weekly Plan",
  meals: "5 Meals a Week",
  schedule: "Monday to Friday",
  status: "Active",
  image: "/images/basic-plan-food.jpg",
};

export default function CustomerDashboardPage() {
  return (
    <main className="customer-dashboard">
      {/* Use the shared customer sidebar. */}
      <CustomerSidebar />

      {/* Dashboard main content. */}
      <section className="customer-dashboard-content">
        <header className="customer-welcome">
          <div>
            <h1>Welcome, Customer!</h1>
            <p>Here is your account overview.</p>
          </div>
        </header>

        {/* Dashboard summary cards. */}
        <section className="customer-stats">
          {dashboardStats.map((stat) => {
            const Icon = stat.icon;

            return (
              <article className="customer-stat-card" key={stat.title}>
                <div className="customer-stat-icon">
                  <Icon size={22} />
                </div>
                <div>
                  <p>{stat.title}</p>
                  <h2>{stat.value}</h2>
                </div>
              </article>
            );
          })}
        </section>

        {/* Current subscription overview. */}
        <section className="customer-current-plan">
          <div className="customer-section-heading">
            <h2>Current Plan</h2>
            <span className="customer-plan-status">
              <ShieldCheck size={15} />
              {currentPlan.status}
            </span>
          </div>

          <article className="customer-plan-card">
            <img
              src={currentPlan.image}
              alt="Current meal plan"
              className="customer-plan-image"
            />

            <div className="customer-plan-information">
              <h3>{currentPlan.name}</h3>
              <p>{currentPlan.meals}</p>
              <p>{currentPlan.schedule}</p>
              <p>Meals are scheduled for weekdays only.</p>

              <Link
                to="/customer/subscription"
                className="customer-view-button"
              >
                View Details
                <ArrowRight size={17} />
              </Link>
            </div>
          </article>
        </section>
      </section>
    </main>
  );
}
