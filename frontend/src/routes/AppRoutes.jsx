import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useParams } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import { USER_ROLES } from "../config/appConfig";

const VerificationPage = lazy(() => import("../Pages/authentication/VerificationPage"));
const ResetPasswordPage = lazy(() => import("../Pages/authentication/ResetPasswordPage"));
const VerifyEmailPage = lazy(() => import("../Pages/authentication/VerifyEmailPage"));
const HomePage = lazy(() => import("../Pages/public/HomePage"));
const LoginPage = lazy(() => import("../Pages/authentication/LoginPage"));
const RegisterPage = lazy(() => import("../Pages/authentication/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("../Pages/authentication/ForgotPasswordPage"));

const PlansPage = lazy(() => import("../Pages/public/PlansPage"));
const PlanDetailPage = lazy(() => import("../Pages/public/PlanDetailPage"));
const CustomizePlanPage = lazy(() => import("../Pages/public/CustomizePlanPage"));
const BookingConfirmationPage = lazy(() => import("../Pages/public/BookingConfirmationPage"));
const PaymentInformationPage = lazy(() => import("../Pages/public/PaymentInformationPage"));
const DeliveryDetailsPage = lazy(() => import("../Pages/public/DeliveryDetailsPage"));

import ComingSoonPage from "../components/common/ComingSoonPage";
const CartPage = lazy(() => import("../Pages/customer/CartPage"));

const CustomerDashboardPage = lazy(() => import("../Pages/customer/CustomerDashboardPage"));
const CustomerProfilePage = lazy(() => import("../Pages/customer/CustomerProfilePage"));
const CustomerSubscriptionPage = lazy(() => import("../Pages/customer/CustomerSubscriptionPage"));
const CustomerMealSchedulePage = lazy(() => import("../Pages/customer/CustomerMealSchedulePage"));
const CustomerBuyPlansPage = lazy(() => import("../Pages/customer/CustomerBuyPlansPage"));
const CustomerComplaintsPage = lazy(() => import("../Pages/customer/CustomerComplaintsPage"));

const CorporateDashboardPage = lazy(() => import("../Pages/corporate/CorporateDashboardPage"));
const CorporateProfilePage = lazy(() => import("../Pages/corporate/CorporateProfilePage"));
const CorporateSubscriptionPage = lazy(
  () => import("../Pages/corporate/CorporateSubscriptionPage"),
);
const CorporateSchedulePage = lazy(() => import("../Pages/corporate/CorporateSchedulePage"));
const CorporateBuyPlansPage = lazy(() => import("../Pages/corporate/CorporateBuyPlansPage"));
const CorporateComplaintsPage = lazy(() => import("../Pages/corporate/CorporateComplaintsPage"));
const CorporateSubscriptionsListPage = lazy(
  () => import("../Pages/corporate/CorporateSubscriptionsListPage"),
);

const AdminLayout = lazy(() => import("../Pages/admin/AdminLayout"));
const AdminOverviewPage = lazy(() => import("../Pages/admin/AdminOverviewPage"));
const AdminCustomersPage = lazy(() => import("../Pages/admin/AdminCustomersPage"));
const AdminCorporatesPage = lazy(() => import("../Pages/admin/AdminCorporatesPage"));
const AdminCategoriesPage = lazy(() => import("../Pages/admin/AdminCategoriesPage"));
const AdminFoodItemsPage = lazy(() => import("../Pages/admin/AdminFoodItemsPage"));
const AdminPlansPage = lazy(() => import("../Pages/admin/AdminPlansPage"));
const AdminMenusPage = lazy(() => import("../Pages/admin/AdminMenusPage"));
const AdminBookingsPage = lazy(() => import("../Pages/admin/AdminBookingsPage"));
const AdminSubscriptionsPage = lazy(() => import("../Pages/admin/AdminSubscriptionsPage"));
const AdminPaymentsPage = lazy(() => import("../Pages/admin/AdminPaymentsPage"));
const AdminDeliveriesPage = lazy(() => import("../Pages/admin/AdminDeliveriesPage"));
const AdminDiscountsPage = lazy(() => import("../Pages/admin/AdminDiscountsPage"));
const AdminComplaintsPage = lazy(() => import("../Pages/admin/AdminComplaintsPage"));
const AdminReportsPage = lazy(() => import("../Pages/admin/AdminReportsPage"));
const AdminSettingsPage = lazy(() => import("../Pages/admin/AdminSettingsPage"));

function PlanDetailPageWrapper() {
  const { planType } = useParams();
  return <PlanDetailPage planType={planType} />;
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<p role="status">Loading…</p>}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
        <Route path="/complete-profile" element={<RegisterPage />} />
        <Route path="/verify-account" element={<VerificationPage />} />

        <Route path="/plans" element={<PlansPage />} />
        <Route path="/plans/:planType" element={<PlanDetailPageWrapper />} />

        <Route element={<ProtectedRoute allowedRoles={["individual", "corporate"]} />}>
          <Route path="/cart" element={<CartPage />} />
          <Route path="/delivery-details" element={<DeliveryDetailsPage />} />
          <Route path="/booking-confirmation" element={<BookingConfirmationPage />} />
          <Route path="/payment-information" element={<PaymentInformationPage />} />

          <Route path="/customize" element={<CustomizePlanPage />} />
        </Route>

        <Route path="/unauthorized" element={<ComingSoonPage title="Unauthorized Access" />} />

        <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.INDIVIDUAL]} />}>
          <Route path="/customer" element={<CustomerDashboardPage />} />
          <Route path="/customer/profile" element={<CustomerProfilePage />} />
          <Route path="/customer/subscription" element={<CustomerSubscriptionPage />} />
          <Route path="/customer/customization" element={<CustomizePlanPage />} />
          <Route path="/customer/schedule" element={<CustomerMealSchedulePage />} />
          <Route path="/customer/buy-plans" element={<CustomerBuyPlansPage />} />
          <Route path="/customer/complaints" element={<CustomerComplaintsPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.CORPORATE]} />}>
          <Route path="/corporate" element={<CorporateDashboardPage />} />
          <Route path="/corporate/profile" element={<CorporateProfilePage />} />
          <Route path="/corporate/subscription" element={<CorporateSubscriptionPage />} />
          <Route path="/corporate/subscriptions" element={<CorporateSubscriptionsListPage />} />
          <Route path="/corporate/schedule" element={<CorporateSchedulePage />} />
          <Route path="/corporate/buy-plans" element={<CorporateBuyPlansPage />} />
          <Route path="/corporate/customize" element={<CustomizePlanPage />} />
          <Route path="/corporate/complaints" element={<CorporateComplaintsPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="corporates" element={<AdminCorporatesPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="food-items" element={<AdminFoodItemsPage />} />
            <Route path="plans" element={<AdminPlansPage />} />
            <Route path="customization" element={<CustomizePlanPage />} />
            <Route path="menus" element={<AdminMenusPage />} />
            <Route path="bookings" element={<AdminBookingsPage />} />
            <Route path="subscriptions" element={<AdminSubscriptionsPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="deliveries" element={<AdminDeliveriesPage />} />
            <Route path="discounts" element={<AdminDiscountsPage />} />
            <Route path="complaints" element={<AdminComplaintsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
