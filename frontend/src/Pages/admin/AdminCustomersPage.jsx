import { useInitialLoad } from "../../hooks/useInitialLoad";
import { useMemo, useState } from "react";
import { Search, Users, Eye } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-customers.css";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadCustomers(background = false) {
    try {
      if (background !== true) setLoading(true);
      const result = await apiRequest("/admin/customers");
      setCustomers(result.data || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load customers.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadCustomers, true);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        String(customer.name || "")
          .toLowerCase()
          .includes(search) ||
        String(customer.email || "")
          .toLowerCase()
          .includes(search) ||
        String(customer.phone || "")
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && customer.isActive === true) ||
        (statusFilter === "inactive" && customer.isActive === false);

      return matchesSearch && matchesStatus;
    });
  }, [customers, searchTerm, statusFilter]);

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
    <main className="admin-customers">
      <header className="admin-customers-header">
        <div>
          <p className="admin-customers-label">ADMIN PANEL</p>
          <h1>Customer Management</h1>
          <p>View and manage individual customer accounts.</p>
        </div>

        <div className="admin-customers-total">
          <Users size={20} />
          <span>{customers.length} Customers</span>
        </div>
      </header>

      <section className="admin-customers-panel">
        <div className="admin-customers-toolbar">
          <div className="admin-customers-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search name, email or phone..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter customers by status"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {error && <p className="admin-customers-error">{error}</p>}

        <div className="admin-customers-table-wrap">
          <table className="admin-customers-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Contact Number</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">
                    <div className="admin-customers-empty">
                      <p>Loading customers...</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr id={"record-" + customer._id} key={customer._id}>
                    <td>{customer.name || "—"}</td>
                    <td>{customer.email || "—"}</td>
                    <td>{customer.phone || "—"}</td>
                    <td>
                      <span
                        className={`admin-customer-status ${
                          customer.isActive ? "active" : "inactive"
                        }`}
                      >
                        {customer.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>{formatDate(customer.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        className="admin-customer-details-button"
                        onClick={() => setSelectedCustomer(customer)}
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}

              {!loading && filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div className="admin-customers-empty">
                      <Users size={30} />
                      <h3>No customer records found</h3>
                      <p>
                        {customers.length === 0
                          ? "Customers will appear here once they register."
                          : "No customers match your search or filter."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedCustomer && (
        <section className="admin-customer-detail">
          <div>
            <h2>Customer Details</h2>
            <button type="button" onClick={() => setSelectedCustomer(null)}>
              Close
            </button>
          </div>

          <p>
            <strong>Name:</strong> {selectedCustomer.name || "—"}
          </p>
          <p>
            <strong>Email:</strong> {selectedCustomer.email || "—"}
          </p>
          <p>
            <strong>Phone:</strong> {selectedCustomer.phone || "—"}
          </p>
          <p>
            <strong>Status:</strong> {selectedCustomer.isActive ? "Active" : "Inactive"}
          </p>
          <p>
            <strong>Joined:</strong> {formatDate(selectedCustomer.createdAt)}
          </p>
          <p>
            <strong>Account ID:</strong> {selectedCustomer._id}
          </p>
        </section>
      )}
    </main>
  );
}
