import PaymentForm from "./PaymentForm";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Copy, Check } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import { fetchPublicWebsiteSettings } from "../../services/websiteSettingsService";
import { clearCart } from "../../utils/cartStore";
import "../../styles/components/payment-information.css";

export default function PaymentInformationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const booking = location.state?.booking || {};

  const [paymentMethod, setPaymentMethod] = useState("JazzCash");
  const [transactionReference, setTransactionReference] = useState("");
  const [paymentProof, setPaymentProof] = useState(null);
  const [proofPreview, setProofPreview] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copiedField, setCopiedField] = useState("");

  const [websiteSettings, setWebsiteSettings] = useState({});
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [settingsError, setSettingsError] = useState(false);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    let active = true;

    fetchPublicWebsiteSettings()
      .then((data) => {
        if (active) setWebsiteSettings(data || {});
      })
      .catch(() => { if (active) setSettingsError(true); })
      .finally(() => {
        if (active) setLoadingSettings(false);
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  function getAccountDetails(method) {
    if (method === "JazzCash") {
      return {
        title: "JazzCash Account",
        accountTitle: websiteSettings.jazzcashAccountTitle || "",
        accountNumber: websiteSettings.jazzcashAccountNumber || "",
      };
    }

    if (method === "Easypaisa") {
      return {
        title: "Easypaisa Account",
        accountTitle: websiteSettings.easypaisaAccountTitle || "",
        accountNumber: websiteSettings.easypaisaAccountNumber || "",
      };
    }

    return {
      title: "Bank Transfer Details",
      bankName: websiteSettings.bankName || "",
      accountTitle: websiteSettings.bankAccountTitle || "",
      accountNumber: websiteSettings.bankAccountNumber || "",
      iban: websiteSettings.bankIban || "",
    };
  }

  const accountDetails = getAccountDetails(paymentMethod);

  async function copyAccountDetail(value, field) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
    } catch {
      setError("Unable to copy. Please select and copy the account detail.");
    }
  }

  function handleProofChange(event) {
    const file = event.target.files?.[0];
    setError("");
    setPaymentProof(null);
    setProofPreview("");

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

    if (!allowedTypes.includes(file.type)) {
      setError("Upload a JPG, PNG, WEBP image or PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size > 1000000) {
      setError("Please choose a proof file smaller than 1 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const proof = {
        name: file.name,
        type: file.type,
        dataUrl: reader.result,
      };
      setPaymentProof(proof);
      if (file.type.startsWith("image/")) setProofPreview(reader.result);
    };
    reader.onerror = () => setError("Unable to read this receipt file.");
    reader.readAsDataURL(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loadingSettings || settingsError) return;
    setError("");

    if (!booking.reference && !booking.subscriptionId) {
      setError(
        "Booking reference is missing. Return to booking confirmation or your subscription.",
      );
      return;
    }

    if (!transactionReference.trim()) {
      setError("Please enter your transaction reference.");
      return;
    }

    if (!paymentProof?.dataUrl) {
      setError("Payment proof is required. Upload your screenshot or PDF.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        amount: booking.totalAmount,
        orderId: booking.subscriptionId ? undefined : booking._id,
        paymentMethod,
        transactionReference: transactionReference.trim(),
        paymentProof,
      };

      if (booking.reference) {
        payload.bookingReference = booking.reference;
      }

      if (booking.subscriptionId) {
        payload.subscriptionId = booking.subscriptionId;
      }

      await apiRequest("/payments", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      clearCart();
      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Unable to submit payment. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function renderCopyRow(label, value, field) {
    return (
      <div className="bank-detail-row" key={field}>
        <span>{label}</span>
        <strong>{value || "Not configured"}</strong>
        {value && (
          <button
            type="button"
            onClick={() => copyAccountDetail(value, field)}
            aria-label={`Copy ${label}`}
          >
            {copiedField === field ? <Check size={16} /> : <Copy size={16} />}
            {copiedField === field ? "Copied" : "Copy"}
          </button>
        )}
      </div>
    );
  }

  return (
    <PaymentForm
      navigate={navigate}
      booking={booking}
      paymentMethod={paymentMethod}
      setPaymentMethod={setPaymentMethod}
      transactionReference={transactionReference}
      setTransactionReference={setTransactionReference}
      paymentProof={paymentProof}
      proofPreview={proofPreview}
      error={error}
      submitted={submitted}
      saving={saving}
      setCopiedField={setCopiedField}
      loadingSettings={loadingSettings}
      settingsError={settingsError}
      retrySettings={()=>{setSettingsError(false);setLoadingSettings(true);retry(n=>n+1);}}
      accountDetails={accountDetails}
      handleProofChange={handleProofChange}
      handleSubmit={handleSubmit}
      renderCopyRow={renderCopyRow}
    />
  );
}
