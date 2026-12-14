
// React Router components define public, protected and nested page routes.
import { Routes, Route, Navigate, useParams } from "react-router-dom";

// Import the existing role-based route protection.
import ProtectedRoute from "./ProtectedRoute";
import { USER_ROLES } from "../config/appConfig";

// Import public homepage and authentication pages.
import HomePage from "../Pages/public/HomePage";
import LoginPage from "../Pages/authentication/LoginPage";
import RegisterPage from "../Pages/authentication/RegisterPage";
import ForgotPasswordPage from "../Pages/authentication/ForgotPasswordPage";

// Import public plan and customization pages.
import PlansPage from "../Pages/public/PlansPage";
import PlanDetailPage from "../Pages/public/PlanDetailPage";
import CustomizePlanPage from "../Pages/public/CustomizePlanPage";
import BookingConfirmationPage from "../Pages/public/BookingConfirmationPage";
import PaymentInformationPage from "../Pages/public/PaymentInformationPage";

// Import shared pages and components.
import ComingSoonPage from "../components/common/ComingSoonPage";
import CartPage from "../Pages/customer/CartPage";

// Import individual customer pages.
import CustomerDashboardPage from "../Pages/customer/CustomerDashboardPage";
import CustomerProfilePage from "../Pages/customer/CustomerProfilePage";
import CustomerSubscriptionPage from "../Pages/customer/CustomerSubscriptionPage";
import CustomerMealSchedulePage from "../Pages/customer/CustomerMealSchedulePage";
import CustomerBuyPlansPage from "../Pages/customer/CustomerBuyPlansPage";
import CustomerComplaintsPage from "../Pages/customer/CustomerComplaintsPage";

// Import corporate pages.
import CorporateDashboardPage from "../Pages/corporate/CorporateDashboardPage";
import CorporateProfilePage from "../Pages/corporate/CorporateProfilePage";
import CorporateSubscriptionPage from "../Pages/corporate/CorporateSubscriptionPage";
import CorporateSchedulePage from "../Pages/corporate/CorporateSchedulePage";
import CorporateBuyPlansPage from "../Pages/corporate/CorporateBuyPlansPage";
import CorporateCustomizationPage from "../Pages/corporate/CorporateCustomizationPage";
import CorporateComplaintsPage from "../Pages/corporate/CorporateComplaintsPage";

// Import the shared admin layout and all admin pages.
import AdminLayout from "../Pages/admin/AdminLayout";
import AdminOverviewPage from "../Pages/admin/AdminOverviewPage";
import AdminCustomersPage from "../Pages/admin/AdminCustomersPage";
import AdminCorporatesPage from "../Pages/admin/AdminCorporatesPage";
import AdminCategoriesPage from "../Pages/admin/AdminCategoriesPage";
import AdminFoodItemsPage from "../Pages/admin/AdminFoodItemsPage";
import AdminPlansPage from "../Pages/admin/AdminPlansPage";
import AdminCustomizationPage from "../Pages/admin/AdminCustomizationPage";
import AdminMenusPage from "../Pages/admin/AdminMenusPage";
import AdminBookingsPage from "../Pages/admin/AdminBookingsPage";
import AdminSubscriptionsPage from "../Pages/admin/AdminSubscriptionsPage";
import AdminPaymentsPage from "../Pages/admin/AdminPaymentsPage";
import AdminDeliveriesPage from "../Pages/admin/AdminDeliveriesPage";
import AdminDiscountsPage from "../Pages/admin/AdminDiscountsPage";
import AdminComplaintsPage from "../Pages/admin/AdminComplaintsPage";
import AdminReportsPage from "../Pages/admin/AdminReportsPage";
import AdminSettingsPage from "../Pages/admin/AdminSettingsPage";

// Import the customer delivery information form.
import DeliveryDetailsPage from "../Pages/public/DeliveryDetailsPage";

// Read the plan ID from the URL and pass it to the existing detail page.
function PlanDetailPageWrapper() {
  const { planType } = useParams();
  return <PlanDetailPage planType={planType} />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public homepage and authentication routes. */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Public predefined plan and customization routes. */}
      <Route path="/plans" element={<PlansPage />} />
      {/* A dynamic route supports both the original and Admin-created plans. */}
      <Route path="/plans/:planType" element={<PlanDetailPageWrapper />} />
      <Route path="/customize" element={<CustomizePlanPage />} />

      {/* Cart, delivery and booking-related routes. */}
      
// Cart, delivery and booking-related routes.
<Route path="/cart" element={<CartPage />} />

{/* Display the delivery form during the booking process. */}
<Route
  path="/delivery-details"
  element={<DeliveryDetailsPage />}
/>

<Route
  path="/booking-confirmation"
  element={<BookingConfirmationPage />}
/>

<Route
  path="/payment-information"
  element={<PaymentInformationPage />}
/>

      {/* Display an access message when a user is not authorized. */}
      <Route
        path="/unauthorized"
        element={<ComingSoonPage title="Unauthorized Access" />}
      />

      {/* Individual customer routes require the individual customer role. */}
      <Route
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.INDIVIDUAL]} />
        }
      >
        <Route path="/customer" element={<CustomerDashboardPage />} />
        <Route path="/customer/profile" element={<CustomerProfilePage />} />
        <Route
          path="/customer/subscription"
          element={<CustomerSubscriptionPage />}
        />
        <Route
          path="/customer/schedule"
          element={<CustomerMealSchedulePage />}
        />
        <Route
          path="/customer/buy-plans"
          element={<CustomerBuyPlansPage />}
        />
        <Route
          path="/customer/complaints"
          element={<CustomerComplaintsPage />}
        />
      </Route>

      {/* Corporate routes require the corporate customer role. */}
      <Route
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.CORPORATE]} />
        }
      >
        <Route path="/corporate" element={<CorporateDashboardPage />} />
        <Route
          path="/corporate/profile"
          element={<CorporateProfilePage />}
        />
        <Route
          path="/corporate/subscription"
          element={<CorporateSubscriptionPage />}
        />
        <Route
          path="/corporate/schedule"
          element={<CorporateSchedulePage />}
        />
        <Route
          path="/corporate/buy-plans"
          element={<CorporateBuyPlansPage />}
        />
        <Route
          path="/corporate/customize"
          element={<CorporateCustomizationPage />}
        />
        <Route
          path="/corporate/complaints"
          element={<CorporateComplaintsPage />}
        />
      </Route>

      {/* Admin routes use one shared sidebar layout and nested page outlet. */}
      <Route
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} />
        }
      >
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="corporates" element={<AdminCorporatesPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="food-items" element={<AdminFoodItemsPage />} />
          <Route path="plans" element={<AdminPlansPage />} />
          <Route
            path="customization"
            element={<AdminCustomizationPage />}
          />
          <Route path="menus" element={<AdminMenusPage />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
          <Route
            path="subscriptions"
            element={<AdminSubscriptionsPage />}
          />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="deliveries" element={<AdminDeliveriesPage />} />
          <Route path="discounts" element={<AdminDiscountsPage />} />
          <Route path="complaints" element={<AdminComplaintsPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>

      {/* Redirect unknown URLs to the public homepage. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
