import CorporateSubscriptionDashboard from "./CorporateSubscriptionDashboard";
import { useEffect, useState } from "react";

import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import "../../styles/layouts/corporate-subscription.css";

export default function CorporateSubscriptionPage() {
  const { user } = useAuth();

  const [plans, setPlans] = useState([]);
  const [menus, setMenus] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [subscriptionType, setSubscriptionType] = useState("predefined");
  const [planName, setPlanName] = useState("");
  const [menuId, setMenuId] = useState("");
  const [duration, setDuration] = useState("");
  const [headcount, setHeadcount] = useState(
    Number(user?.corporateProfile?.headcount) >= 3 ? Number(user.corporateProfile.headcount) : 3,
  );
  const [deliveryAddress, setDeliveryAddress] = useState(
    user?.corporateProfile?.companyAddress || "",
  );

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [pricing, setPricing] = useState(null);
  const [pricingError, setPricingError] = useState("");
  const [loadingPricing, setLoadingPricing] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadOptions() {
      try {
        setLoadingOptions(true);
        const [plansResult, menusResult] = await Promise.all([
          apiRequest("/plans"),
          apiRequest("/menus"),
        ]);

        if (!active) return;

        setPlans(Array.isArray(plansResult.plans) ? plansResult.plans : []);
        setMenus(Array.isArray(menusResult.menus) ? menusResult.menus : []);
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load plans and menus.");
        }
      } finally {
        if (active) setLoadingOptions(false);
      }
    }

    loadOptions();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadPricing() {
      setPricing(null);
      setPricingError("");

      if (
        subscriptionType !== "predefined" ||
        !planName ||
        !["weekly", "monthly"].includes(duration) ||
        !Number.isInteger(Number(headcount)) ||
        Number(headcount) < 3
      ) {
        return;
      }

      try {
        setLoadingPricing(true);
        const result = await apiRequest("/corporate/calculate-price", {
          method: "POST",
          body: JSON.stringify({
            planName,
            duration,
            headcount: Number(headcount),
          }),
        });

        if (active) {
          setPricing(result.data || null);
        }
      } catch (err) {
        if (active) {
          setPricingError(err.message || "Unable to calculate pricing.");
        }
      } finally {
        if (active) setLoadingPricing(false);
      }
    }

    loadPricing();

    return () => {
      active = false;
    };
  }, [subscriptionType, planName, duration, headcount]);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (subscriptionType === "custom") {
      setError("Custom subscriptions are created from the Customization page.");
      return;
    }

    if (!planName) {
      setError("Please select a predefined plan.");
      return;
    }

    if (!["weekly", "monthly"].includes(duration)) {
      setError("Please select a subscription duration.");
      return;
    }

    if (!Number.isInteger(Number(headcount)) || Number(headcount) < 3) {
      setError("Corporate headcount must be at least 3 people.");
      return;
    }

    if (!deliveryAddress.trim()) {
      setError("Please enter the delivery address.");
      return;
    }

    const estimatedPrice =
      pricing && Number.isFinite(Number(pricing.finalPrice)) ? Number(pricing.finalPrice) : 0;

    const payload = {
      customerType: "corporate",
      companyName: user?.corporateProfile?.companyName || "",
      representativeName: user?.corporateProfile?.representativeName || "",
      headcount: Number(headcount),
      subscriptionType: "predefined",
      planName,
      duration,
      deliveryAddress: deliveryAddress.trim(),
      estimatedPrice,
    };

    if (menuId) {
      payload.menuId = menuId;
    }

    try {
      setSubmitting(true);
      const result = await apiRequest("/subscription-requests", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const requestId = result?.data?._id || "";
      setMessage(
        `Subscription request submitted. Reference: ${requestId || "—"}. Our team will review it and contact you.`,
      );
    } catch (err) {
      setError(err.message || "Unable to submit the subscription request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <CorporateSubscriptionDashboard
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
      pricing={pricing}
      pricingError={pricingError}
      loadingPricing={loadingPricing}
      handleSubmit={handleSubmit}
    />
  );
}
