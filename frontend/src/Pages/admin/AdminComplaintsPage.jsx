import Thread from "../../Thread";
import { useInitialLoad } from "../../hooks/useInitialLoad";
import { useMemo, useState } from "react";
import { Search, MessageSquare } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-complaints.css";

const STATUS_OPTIONS = ["open", "in_progress", "resolved", "closed"];

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadComplaints(background = false) {
    try {
      if (background !== true) setLoading(true);
      const result = await apiRequest("/complaints");
      setComplaints(result.data || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load complaints.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadComplaints, true);

  async function handleStatusChange(id, status) {
    try {
      await apiRequest(`/complaints/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadComplaints();
    } catch (err) {
      setError(err.message || "Unable to update complaint status.");
    }
  }

  const filteredComplaints = useMemo(() => {
    return complaints.filter((item) => {
      const customerName =
        typeof item.customer === "object" ? item.customer?.name : item.customer || "";
      const searchable = [item._id, customerName, item.subject, item.description, item.status]
        .join(" ")
        .toLowerCase();
      return searchable.includes(search.toLowerCase());
    });
  }, [complaints, search]);

  return (
    <div className="admin-complaints-page">
      <div className="admin-complaints-heading">
        <div>
          <h1>Complaint Management</h1>
          <p>Review and update customer complaint records.</p>
        </div>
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

        {error && <p className="complaint-error">{error}</p>}

        <div className="complaint-table-wrapper">
          <table className="complaint-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Subject</th>
                <th>Category</th>
                <th>Description</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="complaint-empty">
                    Loading complaints...
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((item) => {
                  const customerName =
                    typeof item.customer === "object" ? item.customer?.name : item.customer || "—";
                  return (
                    <tr id={"record-" + item._id} key={item._id}>
                      <td>{customerName}</td>
                      <td>{item.subject || "—"}</td>
                      <td>{item.category || "—"}</td>
                      <td>
                        {item.description || "—"}
                        <Thread item={item} admin reload={loadComplaints} />
                      </td>
                      <td>
                        <select
                          value={item.status || "open"}
                          onChange={(e) => handleStatusChange(item._id, e.target.value)}
                          className="complaint-status-select"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
              {!loading && filteredComplaints.length === 0 && (
                <tr>
                  <td colSpan="5" className="complaint-empty">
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
    </div>
  );
}
