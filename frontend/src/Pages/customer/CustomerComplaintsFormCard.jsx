import { Send } from "lucide-react";

export default function CustomerComplaintsFormCard({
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
    <section className="complaint-form-card">
      <h2>Submit a Complaint</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="complaint-subject">Subject</label>
        <input
          id="complaint-subject"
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

        <label htmlFor="complaint-category">Complaint Category</label>
        <select
          id="complaint-category"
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

        <label htmlFor="complaint-reference">Reference ID (optional)</label>
        <input
          id="complaint-reference"
          type="text"
          value={referenceId}
          onChange={(event) => setReferenceId(event.target.value)}
          placeholder="Order, subscription or booking reference"
          maxLength={100}
        />

        <label htmlFor="complaint-description">Description</label>
        <textarea
          id="complaint-description"
          rows={5}
          placeholder="Describe your complaint..."
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            setMessage("");
            setError("");
          }}
          required
        />

        {message && (
          <p className="complaint-message" role="status">
            {message}
          </p>
        )}

        {error && (
          <p className="complaint-message" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="complaint-submit-button" disabled={submitting}>
          <Send size={17} />
          {submitting ? "Submitting..." : "Submit Complaint"}
        </button>
      </form>
    </section>
  );
}
