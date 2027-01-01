import Thread from "../../Thread";
import { useInitialLoad } from "../../hooks/useInitialLoad";
import CorporateComplaintsFormCard from "./CorporateComplaintsFormCard";
import CorporateSidebar from "./CorporateSidebar";
import { useState } from "react";

import { ClipboardList, MessageSquareWarning, RefreshCw } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import "../../styles/layouts/corporate-complaints.css";

const categoryOptions = [
  { value: "general", label: "General" },
  { value: "food_quality", label: "Food Quality" },
  { value: "delivery", label: "Delivery" },
  { value: "missing_item", label: "Missing Item" },
  { value: "payment", label: "Payment" },
  { value: "subscription", label: "Subscription" },
  { value: "other", label: "Other" },
];

const statusLabels = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

function categoryLabel(value) {
  return categoryOptions.find((item) => item.value === value)?.label || value;
}

function statusLabel(value) {
  return statusLabels[value] || value;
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

export default function CorporateComplaintsPage() {
  const { user } = useAuth();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [referenceId, setReferenceId] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadComplaints(background = false) {
    try {
      if (background !== true) setLoading(true);
      setError("");
      const result = await apiRequest("/complaints/my");
      setComplaints(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Unable to load complaints.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadComplaints, true);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    const companyName = user?.corporateProfile?.companyName || "";

    if (!companyName.trim()) {
      setError(
        "Please complete your Company Profile (company name) before submitting a complaint.",
      );
      return;
    }

    if (!subject.trim()) {
      setError("Please enter a subject for the complaint.");
      return;
    }

    if (!category) {
      setError("Please select a complaint category.");
      return;
    }

    if (!description.trim()) {
      setError("Please enter the complaint description.");
      return;
    }

    const payload = {
      customerType: "corporate",
      companyName: companyName.trim(),
      subject: subject.trim(),
      category,
      description: description.trim(),
      referenceId: referenceId.trim(),
    };

    try {
      setSubmitting(true);
      await apiRequest("/complaints", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSubject("");
      setCategory("");
      setDescription("");
      setReferenceId("");
      setMessage("Your complaint has been submitted successfully.");
      await loadComplaints();
    } catch (err) {
      setError(err.message || "Unable to submit complaint.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="customer-dashboard corporate-dashboard">
      <CorporateSidebar />

      <main className="customer-dashboard-content">
        <header className="corporate-complaints-header">
          <span>CORPORATE ACCOUNT</span>
          <h1>Complaints</h1>
          <p>Submit an issue or review your company's previous complaints.</p>
        </header>

        <CorporateComplaintsFormCard
          categoryOptions={categoryOptions}
          error={error}
          setError={setError}
          subject={subject}
          setSubject={setSubject}
          category={category}
          setCategory={setCategory}
          description={description}
          setDescription={setDescription}
          referenceId={referenceId}
          setReferenceId={setReferenceId}
          message={message}
          setMessage={setMessage}
          submitting={submitting}
          handleSubmit={handleSubmit}
        />

        <section className="corporate-complaint-history">
          <div className="corporate-complaint-title">
            <ClipboardList size={23} />
            <h2>Complaint History</h2>
          </div>

          <div className="corporate-complaint-history-actions">
            <button
              type="button"
              className="corporate-complaint-refresh"
              onClick={loadComplaints}
              disabled={loading}
              aria-label="Refresh complaints"
            >
              <RefreshCw size={15} />
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {loading ? (
            <p className="corporate-complaint-message">Loading complaints...</p>
          ) : complaints.length === 0 ? (
            <div className="corporate-complaint-empty">
              <MessageSquareWarning size={32} />
              <h3>No Complaints Yet</h3>
              <p>Your submitted complaints will appear here.</p>
            </div>
          ) : (
            <div className="corporate-complaint-list">
              {complaints.map((complaint) => (
                <article className="corporate-complaint-item" id={"record-"+complaint._id} key={complaint._id}>
                  <div className="corporate-complaint-item-heading">
                    <h3>{complaint.subject || categoryLabel(complaint.category)}</h3>
                    <span>{statusLabel(complaint.status)}</span>
                  </div>

                  <p>{complaint.description || "—"}</p>
                  <Thread item={complaint} reload={loadComplaints} />
                  <p></p>

                  <small>
                    {categoryLabel(complaint.category)} · Submitted{" "}
                    {formatDate(complaint.createdAt)}
                    {complaint.referenceId ? ` · Ref: ${complaint.referenceId}` : ""}
                  </small>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
