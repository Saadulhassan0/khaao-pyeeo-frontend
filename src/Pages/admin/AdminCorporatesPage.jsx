
import { useMemo, useState } from "react";
import { Search, Building2, Eye } from "lucide-react";

import "../../styles/layouts/admin-corporates.css";

// Corporate records will be connected to centralized mock data later.
const corporateRecords = [];

export default function AdminCorporatesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [subscriptionFilter, setSubscriptionFilter] = useState("all");
  const [selectedCompany, setSelectedCompany] = useState(null);

  const filteredCompanies = useMemo(() => {
    return corporateRecords.filter((company) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        company.companyName.toLowerCase().includes(search) ||
        company.representative.toLowerCase().includes(search) ||
        company.email.toLowerCase().includes(search);

      const matchesSubscription =
        subscriptionFilter === "all" ||
        company.subscriptionStatus.toLowerCase() === subscriptionFilter;

      return matchesSearch && matchesSubscription;
    });
  }, [searchTerm, subscriptionFilter]);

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
          <span>{corporateRecords.length} Companies</span>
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
            value={subscriptionFilter}
            onChange={(event) =>
              setSubscriptionFilter(event.target.value)
            }
            aria-label="Filter by subscription status"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div className="admin-corporates-table-wrap">
          <table className="admin-corporates-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Representative</th>
                <th>Email</th>
                <th>Headcount</th>
                <th>Subscription</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {filteredCompanies.map((company) => (
                <tr key={company.id}>
                  <td>{company.companyName}</td>
                  <td>{company.representative}</td>
                  <td>{company.email}</td>
                  <td>{company.headcount}</td>
                  <td>{company.subscriptionName}</td>
                  <td>
                    <span className="admin-corporate-status">
                      {company.subscriptionStatus}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-corporate-details-button"
                      onClick={() => setSelectedCompany(company)}
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredCompanies.length === 0 && (
                <tr>
                  <td colSpan="7">
                    <div className="admin-corporates-empty">
                      <Building2 size={30} />
                      <h3>No corporate records available</h3>
                      <p>
                        Company information will appear here when corporate
                        mock data is connected.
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
            <button
              type="button"
              onClick={() => setSelectedCompany(null)}
            >
              Close
            </button>
          </div>

          <p>
            <strong>Company:</strong> {selectedCompany.companyName}
          </p>
          <p>
            <strong>Representative:</strong> {selectedCompany.representative}
          </p>
          <p><strong>Email:</strong> {selectedCompany.email}</p>
          <p><strong>Headcount:</strong> {selectedCompany.headcount}</p>
          <p>
            <strong>Subscription:</strong> {selectedCompany.subscriptionName}
          </p>
          <p>
            <strong>Status:</strong> {selectedCompany.subscriptionStatus}
          </p>
        </section>
      )}
    </main>
  );
}
