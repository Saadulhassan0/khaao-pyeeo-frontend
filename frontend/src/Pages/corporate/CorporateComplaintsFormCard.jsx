import { MessageSquareWarning, Send } from "lucide-react";

export default function CorporateComplaintsFormCard({
  categoryOptions,
  error,
  setError,
  subject,
  setSubject,
  category,
  setCategory,
  description,
  setDescription,
  referenceId,
  setReferenceId,
  message,
  setMessage,
  submitting,
  handleSubmit,
}) {
  return (
    <section className="corporate-complaint-form-card">
      <div className="corporate-complaint-title">
        <MessageSquareWarning size={23} />
        <h2>Submit a Complaint</h2>
      </div>

      <form onSubmit={handleSubmit}>
        <label htmlFor="corporate-complaint-subject">Subject</label>
        <input
          id="corporate-complaint-subject"
          type="text"
          value={subject}
          onChange={(event) => {
            setSubject(event.target.value);
            setMessage("");
            setError("");
          }}
          placeholder="Briefly describe the issue"
          maxLength={120}
          required
        />

        <label htmlFor="corporate-complaint-category">Complaint Category</label>
        <select
          id="corporate-complaint-category"
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setMessage("");
            setError("");
          }}
          required
        >
          <option value="">Select a category</option>
          {categoryOptions.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <label htmlFor="corporate-complaint-reference">Reference ID (optional)</label>
        <input
          id="corporate-complaint-reference"
          type="text"
          value={referenceId}
          onChange={(event) => setReferenceId(event.target.value)}
          placeholder="Order, subscription or booking reference"
          maxLength={100}
        />

        <label htmlFor="corporate-complaint-description">Complaint Description</label>
        <textarea
          id="corporate-complaint-description"
          rows={5}
          placeholder="Describe the issue you are experiencing..."
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            setMessage("");
            setError("");
          }}
          required
        />

        {message && (
          <p className="corporate-complaint-message" role="status">
            {message}
          </p>
        )}

        {error && (
          <p className="corporate-complaint-message" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="corporate-complaint-submit" disabled={submitting}>
          <Send size={17} />
          {submitting ? "Submitting..." : "Submit Complaint"}
        </button>
      </form>
    </section>
  );
}
