import CorporateRequestForm from "./CorporateRequestForm";
import CorporateSidebar from "./CorporateSidebar";
import { ClipboardList, CreditCard } from "lucide-react";

export default function CorporateSubscriptionDashboard({
  plans,
  menus,
  loadingOptions,
  subscriptionType,
  setSubscriptionType,
  planName,
  setPlanName,
  menuId,
  setMenuId,
  duration,
  setDuration,
  headcount,
  setHeadcount,
  deliveryAddress,
  setDeliveryAddress,
  message,
  setMessage,
  error,
  setError,
  submitting,
  pricing,
  pricingError,
  loadingPricing,
  handleSubmit,
}) {
  return (
    <div className="customer-dashboard corporate-dashboard">
      <CorporateSidebar />

      <main className="customer-dashboard-content corporate-subscription-content">
        <header className="corporate-subscription-header">
          <div>
            <p>Corporate Account</p>
            <h1>Corporate Subscription</h1>
            <span>Create and review your company's subscription request.</span>
          </div>
          <ClipboardList size={38} />
        </header>

        <CorporateRequestForm
          plans={plans}
          menus={menus}
          loadingOptions={loadingOptions}
          subscriptionType={subscriptionType}
          setSubscriptionType={setSubscriptionType}
          planName={planName}
          setPlanName={setPlanName}
          menuId={menuId}
          setMenuId={setMenuId}
          duration={duration}
          setDuration={setDuration}
          headcount={headcount}
          setHeadcount={setHeadcount}
          deliveryAddress={deliveryAddress}
          setDeliveryAddress={setDeliveryAddress}
          message={message}
          setMessage={setMessage}
          error={error}
          setError={setError}
          submitting={submitting}
          handleSubmit={handleSubmit}
        />

        {subscriptionType === "predefined" && (
          <section className="corporate-pricing-panel">
            <h2>Subscription Price Summary</h2>

            {loadingPricing ? (
              <p>Calculating price...</p>
            ) : pricingError ? (
              <p className="corporate-subscription-message" role="alert">
                {pricingError}
              </p>
            ) : pricing ? (
              <>
                <div className="corporate-pricing-row">
                  <span>Per-person Price</span>
                  <strong>{pricing.perPersonPrice}</strong>
                </div>

                <div className="corporate-pricing-row">
                  <span>Headcount</span>
                  <strong>{pricing.headcount} people</strong>
                </div>

                <div className="corporate-pricing-row">
                  <span>Base Price</span>
                  <strong>{pricing.basePrice}</strong>
                </div>

                <div className="corporate-pricing-row">
                  <span>Corporate Discount</span>
                  <strong>
                    {pricing.discountPercentage}%
                    {pricing.discountTier ? ` (${pricing.discountTier})` : ""}
                  </strong>
                </div>

                <div className="corporate-pricing-total">
                  <span>Final Price</span>
                  <strong>{pricing.finalPrice}</strong>
                </div>
              </>
            ) : (
              <>
                <div className="corporate-pricing-row">
                  <span>Per-person Price</span>
                  <strong>To be confirmed</strong>
                </div>

                <div className="corporate-pricing-row">
                  <span>Headcount</span>
                  <strong>{headcount} people</strong>
                </div>

                <div className="corporate-pricing-row">
                  <span>Base Price</span>
                  <strong>To be confirmed</strong>
                </div>

                <div className="corporate-pricing-row">
                  <span>Corporate Discount</span>
                  <strong>To be confirmed</strong>
                </div>

                <div className="corporate-pricing-total">
                  <span>Final Price</span>
                  <strong>To be confirmed</strong>
                </div>
              </>
            )}
          </section>
        )}

        <section className="corporate-payment-panel">
          <div>
            <CreditCard size={23} />
            <h2>Payment Status</h2>
          </div>
          <span className="corporate-payment-pending">Pending Confirmation</span>
          <p>Your payment status will be updated after the administrator verifies it.</p>
        </section>
      </main>
    </div>
  );
}
