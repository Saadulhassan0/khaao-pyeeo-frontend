
import { useMemo, useState } from "react";
import { Search, MessageSquare, Plus, Pencil, Trash2, X } from "lucide-react";
import "../../styles/layouts/admin-complaints.css";

const emptyForm = {
  customer: "",
  complaint: "",
  status: "Pending",
};

function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const filteredComplaints = useMemo(() => {
    return complaints.filter((item) =>
      `${item.id} ${item.customer} ${item.complaint} ${item.status}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [complaints, search]);

  const updateField = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    setForm({
      customer: item.customer,
      complaint: item.complaint,
      status: item.status,
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.customer.trim() || !form.complaint.trim()) {
      alert("Please complete all required fields.");
      return;
    }

    if (editingId) {
      setComplaints((prev) =>
        prev.map((item) =>
          item.id === editingId ? { ...item, ...form } : item
        )
      );
    } else {
      setComplaints((prev) => [
        {
          id: `CMP-${Date.now()}`,
          ...form,
          date: new Date().toLocaleDateString(),
        },
        ...prev,
      ]);
    }

    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteComplaint = (id) => {
    if (!window.confirm("Delete this complaint record?")) return;
    setComplaints((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="admin-complaints-page">
      <div className="admin-complaints-heading">
        <div>
          <h1>Complaint Management</h1>
          <p>Review and update customer complaint records.</p>
        </div>

        <button className="complaint-add-btn" onClick={openAddForm}>
          <Plus size={18} /> Add Complaint
        </button>
      </div>

      <div className="complaint-summary">
        <div className="complaint-summary-icon">
          <MessageSquare size={23} />
        </div>
        <div>
          <span>Total Complaints</span>
          <h2>{complaints.length}</h2>
        </div>
      </div>

      <div className="complaint-table-card">
        <div className="complaint-table-header">
          <div>
            <h2>Complaint Records</h2>
            <p>Search and manage submitted complaints.</p>
          </div>

          <div className="complaint-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search complaints..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="complaint-table-wrapper">
          <table className="complaint-table">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Complaint Details</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredComplaints.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.date}</td>
                  <td>{item.customer}</td>
                  <td>{item.complaint}</td>
                  <td>
                    <span className="complaint-status">
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <div className="complaint-actions">
                      <button
                        title="Edit complaint"
                        onClick={() => openEditForm(item)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        title="Delete complaint"
                        onClick={() => deleteComplaint(item.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredComplaints.length === 0 && (
                <tr>
                  <td colSpan="6" className="complaint-empty">
                    {search
                      ? "No matching complaints found."
                      : "No complaint records available yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="complaint-modal-overlay">
          <div className="complaint-modal">
            <div className="complaint-modal-heading">
              <h2>{editingId ? "Update Complaint" : "Add Complaint"}</h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Customer Name *</label>
              <input
                name="customer"
                value={form.customer}
                onChange={updateField}
                placeholder="Enter customer name"
                required
              />

              <label>Complaint Details *</label>
              <textarea
                name="complaint"
                value={form.complaint}
                onChange={updateField}
                placeholder="Enter complaint details"
                rows="4"
                required
              />

              <label>Complaint Status</label>
              <input
                name="status"
                value={form.status}
                onChange={updateField}
                placeholder="Enter status"
              />

              <div className="complaint-modal-actions">
                <button
                  type="button"
                  className="complaint-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="complaint-save-btn">
                  {editingId ? "Save Changes" : "Add Complaint"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminComplaintsPage;
