import { useInitialLoad } from "../../hooks/useInitialLoad";
import CustomerOverview from "./CustomerOverview";
import { useState } from "react";
import { ShoppingBag, CalendarDays, Truck } from "lucide-react";
import CustomerSidebar from "./CustomerSidebar";
import { apiRequest } from "../../services/apiClient";
import { useAuth } from "../../context/useAuth";
import "../../styles/layouts/customer.css";

const statusLabels = {
  pending: "Pending",
  active: "Active",
  paused: "Paused",
  completed: "Completed",
  cancelled: "Cancelled",
  expired: "Expired",
};

function statusLabel(value) {
  if (!value) return "Pending";
  return statusLabels[String(value).toLowerCase()] || value;
}

function durationLabel(value) {
  if (!value) return "—";
  const lower = String(value).toLowerCase();
  if (lower === "weekly") return "Weekly plan";
  if (lower === "monthly") return "Monthly plan";
  return value;
}

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return String(value);
  }
}

export default function CustomerDashboardPage() {
  const { user } = useAuth();

  const [subscriptions, setSubscriptions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [verifyMessage, setVerifyMessage] = useState("");
  const [verifying, setVerifying] = useState(false);

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [subsResult, ordersResult, deliveriesResult] = await Promise.allSettled([
        apiRequest("/subscriptions/my"),
        apiRequest("/orders/my"),
        apiRequest("/deliveries/my"),
      ]);

      setSubscriptions(
        subsResult.status === "fulfilled" && Array.isArray(subsResult.value.data)
          ? subsResult.value.data
          : [],
      );
      setOrders(
        ordersResult.status === "fulfilled" && Array.isArray(ordersResult.value.data)
          ? ordersResult.value.data
          : [],
      );
      setDeliveries(
        deliveriesResult.status === "fulfilled" && Array.isArray(deliveriesResult.value.data)
          ? deliveriesResult.value.data
          : [],
      );

      const allFailed =
        subsResult.status === "rejected" &&
        ordersResult.status === "rejected" &&
        deliveriesResult.status === "rejected";

      if (allFailed) {
        setError(subsResult.reason?.message || "Unable to load dashboard data.");
      }
    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadDashboard);

  async function handleResendVerification() {
    try {
      setVerifying(true);
      setVerifyMessage("");
      const result = await apiRequest("/auth/resend-verification", {
        method: "POST",
      });
      setVerifyMessage(result.message || "Verification email sent.");
    } catch (err) {
      setVerifyMessage(err.message || "Unable to send verification email.");
    } finally {
      setVerifying(false);
    }
  }

  const activeSubscription =
    subscriptions.find((sub) => String(sub.status || "").toLowerCase() === "active") ||
    subscriptions[0] ||
    null;

  const upcomingStatuses = ["scheduled", "preparing", "out_for_delivery"];
  const [now] = useState(() =>
    Date.parse(new Date(Date.now() + 18000000).toISOString().slice(0, 10)),
  );

  const nextDelivery =
    deliveries
      .filter((delivery) => {
        if (!delivery.scheduledDate) return false;
        if (!upcomingStatuses.includes(String(delivery.status || "").toLowerCase())) return false;
        return new Date(delivery.scheduledDate).getTime() >= now;
      })
      .sort(
        (a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime(),
      )[0] || null;

  const planLabel = activeSubscription
    ? activeSubscription.subscriptionType === "custom"
      ? "Custom Subscription"
      : activeSubscription.planName || "Selected Plan"
    : "No active plan";

  const dashboardStats = [
    {
      title: "My Plan",
      value: loading ? "…" : planLabel,
      icon: CalendarDays,
    },
    {
      title: "My Orders",
      value: loading ? "…" : String(orders.length),
      icon: ShoppingBag,
    },
    {
      title: "Next Delivery",
      value: loading ? "…" : nextDelivery ? formatDate(nextDelivery.scheduledDate) : "—",
      icon: Truck,
    },
  ];

  const planImage = (() => {
    const firstMeal = activeSubscription?.mealSchedule?.find((entry) => entry?.meal)?.meal;
    if (firstMeal && typeof firstMeal === "object" && firstMeal.image) {
      return firstMeal.image;
    }
    return "/images/basic-plan-food.jpg";
  })();

  return (
    <main className="customer-dashboard">
      <CustomerSidebar />

      <CustomerOverview
        statusLabel={statusLabel}
        durationLabel={durationLabel}
        user={user}
        loading={loading}
        error={error}
        verifyMessage={verifyMessage}
        verifying={verifying}
        loadDashboard={loadDashboard}
        handleResendVerification={handleResendVerification}
        activeSubscription={activeSubscription}
        planLabel={planLabel}
        dashboardStats={dashboardStats}
        subscriptions={subscriptions} deliveries={deliveries}
        planImage={planImage}
      />
    </main>
  );
}
