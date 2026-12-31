import Today from "../customer/Today";
import CorporateSummary from "./CorporateSummary";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Users, Truck, CalendarDays, ClipboardList, MailWarning } from "lucide-react";
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import CorporateSidebar from "./CorporateSidebar";
import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/apiClient";

export default function CorporateDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [verifyMessage, setVerifyMessage] = useState("");
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const result = await apiRequest("/corporate/dashboard");

        if (active) {
          setDashboard(result.data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load corporate dashboard.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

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

  const subscription = dashboard?.subscription;

  const formatDate = (date) => {
    if (!date) return "Not scheduled";

    return new Date(date).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const overviewStats = [
    {
      label: "Headcount",
      value: dashboard?.company?.headcount ?? "—",
      icon: Users,
    },
    {
      label: "Total Deliveries",
      value: dashboard?.deliveries?.total ?? "—",
      icon: Truck,
    },
    {
      label: "Delivered",
      value: dashboard?.deliveries?.delivered ?? "—",
      icon: ClipboardList,
    },
    {
      label: "Upcoming Deliveries",
      value: dashboard?.deliveries?.upcoming ?? "—",
      icon: CalendarDays,
    },
  ];

  function handlePayNow() {
    if (!subscription) return;

    navigate("/payment-information", {
      state: {
        booking: {
          subscriptionId: subscription._id,
          reference: subscription.bookingReference || "",
          totalAmount: subscription.price,
          customer: dashboard?.company?.companyName || "",
        },
      },
    });
  }

  return (
    <div className="customer-dashboard corporate-dashboard">
      <CorporateSidebar />

      <main className="customer-dashboard-content corporate-content">
        <Today subscriptions={dashboard?.active || []} deliveries={dashboard?.today}/>
        <header className="corporate-welcome">
          <div>
            <p className="corporate-eyebrow">Corporate Account</p>
            <h1>Company Dashboard</h1>
            <p>Welcome to your KHAAO PYEEO corporate dashboard.</p>
          </div>

          <Building2 size={38} />
        </header>

        {user && user.isEmailVerified === false && (
          <section className="verify-email-banner" role="status">
            <MailWarning size={20} />
            <div>
              <strong>Please verify your email address.</strong>
              <p>
                We sent a verification link to your email. Verify to unlock all account features.
              </p>
              <div className="verify-email-actions">
                <button
                  type="button"
                  className="verify-email-button"
                  onClick={handleResendVerification}
                  disabled={verifying}
                >
                  {verifying ? "Sending..." : "Resend Verification Email"}
                </button>
                {verifyMessage && (
                  <span className="verify-email-banner-message">{verifyMessage}</span>
                )}
              </div>
            </div>
          </section>
        )}

        {loading ? (
          <p>Loading corporate dashboard...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : dashboard ? (
          <CorporateSummary
            dashboard={dashboard}
            subscription={subscription}
            formatDate={formatDate}
            overviewStats={overviewStats}
            handlePayNow={handlePayNow}
          />
        ) : null}
      </main>
    </div>
  );
}
