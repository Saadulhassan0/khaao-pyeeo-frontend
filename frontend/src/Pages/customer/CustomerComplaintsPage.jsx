import Thread from "../../Thread";
import { useInitialLoad } from "../../hooks/useInitialLoad";
import CustomerComplaintsFormCard from "./CustomerComplaintsFormCard";
import { useState } from "react";
import { MessageSquare, RefreshCw } from "lucide-react";
import CustomerSidebar from "./CustomerSidebar";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/customer.css";
import "../../styles/layouts/customer-complaints.css";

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

export default function CustomerComplaintsPage() {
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
      customerType: "individual",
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
      setMessage("Your complaint has been submitted.");
      await loadComplaints();
    } catch (err) {
      setError(err.message || "Unable to submit complaint.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="customer-dashboard">
      <CustomerSidebar />

      <section className="customer-dashboard-content complaints-content">
        <header className="complaints-header">
          <div>
            <h1>Complaints & Support</h1>
            <p>Submit a complaint and review its status.</p>
          </div>
          <div className="complaints-header-actions">
            <button
              type="button"
              className="complaints-refresh-button"
              onClick={loadComplaints}
              disabled={loading}
              aria-label="Refresh complaints"
            >
              <RefreshCw size={16} />
              {loading ? "Loading..." : "Refresh"}
            </button>
            <MessageSquare size={34} />
          </div>
        </header>

        <CustomerComplaintsFormCard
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

        <section className="complaint-history">
          <h2>Previous Complaints</h2>

          {loading ? (
            <p className="complaint-message">Loading complaints...</p>
          ) : complaints.length === 0 ? (
            <div className="complaint-empty-state">
              <MessageSquare size={35} />
              <h3>No Complaints Yet</h3>
              <p>Your submitted complaints will appear here.</p>
            </div>
          ) : (
            <div className="complaint-table-wrapper">
              <table className="complaint-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Subject</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((complaint) => (
                    <tr id={"record-" + complaint._id} key={complaint._id}>
                      <td>{formatDate(complaint.createdAt)}</td>
                      <td>{complaint.subject || "—"}</td>
                      <td>{categoryLabel(complaint.category)}</td>
                      <td>
                        {complaint.description || "—"}
                        <Thread item={complaint} reload={loadComplaints} />
                      </td>
                      <td>
                        <span className="complaint-status">{statusLabel(complaint.status)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
