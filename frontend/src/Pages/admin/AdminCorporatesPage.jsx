import { useInitialLoad } from "../../hooks/useInitialLoad";
import { useMemo, useState } from "react";
import { Search, Building2, Eye } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-corporates.css";

export default function AdminCorporatesPage() {
  const [corporates, setCorporates] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadCorporates(background = false) {
    try {
      if (background !== true) setLoading(true);
      const result = await apiRequest("/admin/corporates");
      setCorporates(result.data || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load corporate accounts.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadCorporates, true);

  const filteredCompanies = useMemo(() => {
    return corporates.filter((company) => {
      const search = searchTerm.toLowerCase();
      const profile = company.corporateProfile || {};
      const matchesSearch =
        String(profile.companyName || company.name || "")
          .toLowerCase()
          .includes(search) ||
        String(profile.representativeName || "")
          .toLowerCase()
          .includes(search) ||
        String(company.email || "")
          .toLowerCase()
          .includes(search);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && company.isActive === true) ||
        (statusFilter === "inactive" && company.isActive === false);
      return matchesSearch && matchesStatus;
    });
  }, [corporates, searchTerm, statusFilter]);

  function formatDate(dateString) {
    if (!dateString) return "—";
    try {
      return new Date(dateString).toLocaleDateString("en-PK", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateString;
    }
  }

  return (
    <main className="admin-corporates">
      <header className="admin-corporates-header">
        <div>
          <p className="admin-corporates-label">ADMIN PANEL</p>
          <h1>Corporate Customer Management</h1>
          <p>View company accounts and their subscription information.</p>
        </div>
        <div className="admin-corporates-total">
          <Building2 size={20} />
          <span>{corporates.length} Companies</span>
        </div>
      </header>

      <section className="admin-corporates-panel">
        <div className="admin-corporates-toolbar">
          <div className="admin-corporates-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search company or representative..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter corporate accounts by status"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {error && <p className="admin-corporates-error">{error}</p>}

        <div className="admin-corporates-table-wrap">
          <table className="admin-corporates-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Representative</th>
                <th>Email</th>
                <th>Headcount</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">
                    <div className="admin-corporates-empty">
                      <p>Loading corporate accounts...</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCompanies.map((company) => {
                  const p = company.corporateProfile || {};
                  return (
                    <tr id={"record-" + company._id} key={company._id}>
                      <td>{p.companyName || company.name || "—"}</td>
                      <td>{p.representativeName || "—"}</td>
                      <td>{company.email || "—"}</td>
                      <td>{p.headcount ?? "—"}</td>
                      <td>
                        <span
                          className={`admin-corporate-status ${company.isActive ? "active" : "inactive"}`}
                        >
                          {company.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-corporate-details-button"
                          onClick={() => setSelectedCompany(company)}
                        >
                          <Eye size={16} /> View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
              {!loading && filteredCompanies.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div className="admin-corporates-empty">
                      <Building2 size={30} />
                      <h3>No corporate accounts found</h3>
                      <p>
                        {corporates.length === 0
                          ? "Corporate accounts appear here once companies register."
                          : "No companies match your search or filter."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedCompany && (
        <section className="admin-corporate-detail">
          <div className="admin-corporate-detail-header">
            <h2>Company Details</h2>
            <button type="button" onClick={() => setSelectedCompany(null)}>
              Close
            </button>
          </div>
          <p>
            <strong>Company:</strong>{" "}
            {selectedCompany.corporateProfile?.companyName || selectedCompany.name || "—"}
          </p>
          <p>
            <strong>Representative:</strong>{" "}
            {selectedCompany.corporateProfile?.representativeName || "—"}
          </p>
          <p>
            <strong>Email:</strong> {selectedCompany.email || "—"}
          </p>
          <p>
            <strong>Phone:</strong> {selectedCompany.phone || "—"}
          </p>
          <p>
            <strong>Headcount:</strong> {selectedCompany.corporateProfile?.headcount ?? "—"}
          </p>
          <p>
            <strong>Address:</strong> {selectedCompany.corporateProfile?.companyAddress || "—"}
          </p>
          <p>
            <strong>Status:</strong> {selectedCompany.isActive ? "Active" : "Inactive"}
          </p>
          <p>
            <strong>Joined:</strong> {formatDate(selectedCompany.createdAt)}
          </p>
          <p>
            <strong>Account ID:</strong> {selectedCompany._id}
          </p>
        </section>
      )}
    </main>
  );
}
