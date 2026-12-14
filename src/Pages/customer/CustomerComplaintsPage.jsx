
import { useState } from "react";
import { MessageSquare, Send } from "lucide-react";

// Reuse the shared customer sidebar, including the My Cart link.
import CustomerSidebar from "./CustomerSidebar";

// Import the existing customer dashboard and complaints styles.
import "../../styles/layouts/customer.css";
import "../../styles/layouts/customer-complaints.css";

// Keep the complaint categories from the existing project.
const categories = [
  "Meal Quality",
  "Delivery",
  "Subscription",
  "Other",
];

export default function CustomerComplaintsPage() {
  // Store the selected complaint category.
  const [category, setCategory] = useState("");

  // Store the complaint description entered by the customer.
  const [description, setDescription] = useState("");

  // Store complaints submitted during the current page session.
  const [complaints, setComplaints] = useState([]);

  // Store validation and submission feedback.
  const [message, setMessage] = useState("");

  // Handle complaint submission and basic validation.
  function handleSubmit(event) {
    event.preventDefault();

    // Prevent submission when required fields are empty.
    if (!category || !description.trim()) {
      setMessage("Please select a category and enter a description.");
      return;
    }

    // Create a complaint record for the local frontend demo.
    const newComplaint = {
      id: Date.now(),
      category,
      description: description.trim(),
      date: new Date().toLocaleDateString(),
      status: "Pending",
    };

    // Add the newest complaint to the beginning of the history.
    setComplaints((previous) => [newComplaint, ...previous]);

    // Clear the form after successful submission.
    setCategory("");
    setDescription("");

    // Display confirmation to the customer.
    setMessage("Your complaint has been submitted.");
  }

  return (
    <main className="customer-dashboard">
      {/* Display the shared sidebar on this customer page. */}
      <CustomerSidebar />

      {/* Main content contains the complaint form and history. */}
      <section className="customer-dashboard-content complaints-content">
        {/* Introduce the complaint support section. */}
        <header className="complaints-header">
          <div>
            <h1>Complaints & Support</h1>
            <p>Submit a complaint and review its status.</p>
          </div>

          <MessageSquare size={34} />
        </header>

        {/* Form section for submitting a new customer complaint. */}
        <section className="complaint-form-card">
          <h2>Submit a Complaint</h2>

          <form onSubmit={handleSubmit}>
            {/* Let the customer select the complaint category. */}
            <label htmlFor="complaint-category">
              Complaint Category
            </label>

            <select
              id="complaint-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setMessage("");
              }}
              required
            >
              <option value="">Select a category</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {/* Capture the customer's complaint description. */}
            <label htmlFor="complaint-description">
              Description
            </label>

            <textarea
              id="complaint-description"
              rows={5}
              placeholder="Describe your complaint..."
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setMessage("");
              }}
              required
            />

            {/* Display validation or submission feedback. */}
            {message && (
              <p className="complaint-message" role="status">
                {message}
              </p>
            )}

            {/* Submit the complaint using the local React handler. */}
            <button type="submit" className="complaint-submit-button">
              <Send size={17} />
              Submit Complaint
            </button>
          </form>
        </section>

        {/* Display complaints submitted during this page session. */}
        <section className="complaint-history">
          <h2>Previous Complaints</h2>

          {/* Show an empty state before the first complaint is submitted. */}
          {complaints.length === 0 ? (
            <div className="complaint-empty-state">
              <MessageSquare size={35} />
              <h3>No Complaints Yet</h3>
              <p>Your submitted complaints will appear here.</p>
            </div>
          ) : (
            /* Display submitted complaints in the history table. */
            <div className="complaint-table-wrapper">
              <table className="complaint-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {complaints.map((complaint) => (
                    <tr key={complaint.id}>
                      <td>{complaint.date}</td>
                      <td>{complaint.category}</td>
                      <td>{complaint.description}</td>
                      <td>
                        {/* Show the initial status assigned to the complaint. */}
                        <span className="complaint-status">
                          {complaint.status}
                        </span>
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
