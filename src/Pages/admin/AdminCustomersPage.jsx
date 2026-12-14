
import { useMemo, useState } from "react";
import { Search, Users, Eye } from "lucide-react";

import "../../styles/layouts/admin-customers.css";

// Customer records will be connected to centralized mock data later.
const customerRecords = [];

export default function AdminCustomersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const filteredCustomers = useMemo(() => {
    return customerRecords.filter((customer) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        customer.name.toLowerCase().includes(search) ||
        customer.email.toLowerCase().includes(search) ||
        customer.contact.includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        customer.status.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, statusFilter]);

  return (
    <main className="admin-customers">
      <header className="admin-customers-header">
        <div>
          <p className="admin-customers-label">ADMIN PANEL</p>
          <h1>Customer Management</h1>
          <p>View and manage individual customer records.</p>
        </div>

        <div className="admin-customers-total">
          <Users size={20} />
          <span>{customerRecords.length} Customers</span>
        </div>
      </header>

      <section className="admin-customers-panel">
        <div className="admin-customers-toolbar">
          <div className="admin-customers-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search name, email or contact..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter customers by subscription status"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div className="admin-customers-table-wrap">
          <table className="admin-customers-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Contact Number</th>
                <th>Subscription Status</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.contact}</td>
                  <td>
                    <span className="admin-customer-status">
                      {customer.status}
                    </span>
                  </td>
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
              ))}

              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan="5">
                    <div className="admin-customers-empty">
                      <Users size={30} />
                      <h3>No customer records available</h3>
                      <p>
                        Customer information will appear here when mock
                        customer data is connected.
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
            <button
              type="button"
              onClick={() => setSelectedCustomer(null)}
            >
              Close
            </button>
          </div>

          <p><strong>Name:</strong> {selectedCustomer.name}</p>
          <p><strong>Email:</strong> {selectedCustomer.email}</p>
          <p><strong>Contact:</strong> {selectedCustomer.contact}</p>
          <p><strong>Status:</strong> {selectedCustomer.status}</p>
        </section>
      )}
    </main>
  );
}
