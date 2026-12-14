
// React hooks manage the profile and load saved data for the current account.
import { useEffect, useState } from "react";

// Router components handle sidebar navigation and logout redirects.
import { Link, NavLink, useNavigate } from "react-router-dom";

// Icons provide visual labels for navigation and actions.
import {
  Building2, UserCircle, ClipboardList, CalendarDays, Utensils,
  Users, MessageSquare, Save, LogOut,
} from "lucide-react";

// Import the existing dashboard and profile styles.
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import "../../styles/layouts/corporate-profile.css";

// Use the existing authentication context.
import { useAuth } from "../../context/AuthContext";

// Keep navigation consistent across corporate pages.
const navigation = [
  { label: "Dashboard", path: "/corporate", icon: Building2 },
  { label: "Company Profile", path: "/corporate/profile", icon: UserCircle },
  { label: "Corporate Subscription", path: "/corporate/subscription", icon: ClipboardList },
  { label: "Corporate Schedule", path: "/corporate/schedule", icon: CalendarDays },
  { label: "Buy Plans", path: "/corporate/buy-plans", icon: Utensils },
  { label: "Customization", path: "/corporate/customize", icon: Users },
  { label: "Complaints", path: "/corporate/complaints", icon: MessageSquare },
];

// Define empty values for a new corporate profile.
const initialProfile = {
  companyName: "",
  representativeName: "",
  email: "",
  contactNumber: "",
  companyAddress: "",
};

// Create a separate browser-storage key for each corporate account.
const getProfileKey = (email) =>
  `khaaoPyeeo_corporateProfile_${(email || "guest").toLowerCase()}`;

export default function CorporateProfilePage() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(initialProfile);
  const [message, setMessage] = useState("");

  // Load the saved profile whenever the logged-in account changes.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(getProfileKey(user?.email));
      setProfile(saved ? { ...initialProfile, ...JSON.parse(saved) } : initialProfile);
    } catch {
      setProfile(initialProfile);
    }
    setMessage("");
  }, [user?.email]);

  // Update the matching form field as the user types.
  const handleChange = (event) => {
    const { name, value } = event.target;
    setProfile((previous) => ({ ...previous, [name]: value }));
    setMessage("");
  };

  // Save profile information in browser storage.
  const handleSubmit = (event) => {
    event.preventDefault();

    try {
      localStorage.setItem(
        getProfileKey(user?.email),
        JSON.stringify(profile)
      );
      setMessage("Company profile saved successfully.");
    } catch {
      setMessage("Unable to save profile. Please check browser storage.");
    }
  };

  // End the current login session.
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="customer-dashboard corporate-dashboard">
      <aside className="customer-sidebar">
        <Link to="/corporate" className="customer-brand">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO" />
        </Link>

        <nav className="customer-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/corporate"}
                className={({ isActive }) =>
                  `customer-nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <button type="button" className="customer-logout" onClick={handleLogout}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="customer-dashboard-content corporate-profile-content">
        <header className="corporate-profile-header">
          <div>
            <p>Corporate Account</p>
            <h1>Company Profile</h1>
            <span>Manage your company information.</span>
          </div>
          <Building2 size={38} />
        </header>

        <section className="corporate-profile-card">
          <div className="corporate-profile-title">
            <Building2 size={24} />
            <h2>Company Information</h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="corporate-profile-fields">
              <div className="corporate-profile-field">
                <label htmlFor="companyName">Company Name</label>
                <input
                  id="companyName"
                  name="companyName"
                  value={profile.companyName}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  required
                />
              </div>

              <div className="corporate-profile-field">
                <label htmlFor="representativeName">Representative Name</label>
                <input
                  id="representativeName"
                  name="representativeName"
                  value={profile.representativeName}
                  onChange={handleChange}
                  placeholder="Enter representative name"
                  required
                />
              </div>

              <div className="corporate-profile-field">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={profile.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  required
                />
              </div>

              <div className="corporate-profile-field">
                <label htmlFor="contactNumber">Contact Number</label>
                <input
                  id="contactNumber"
                  name="contactNumber"
                  type="tel"
                  value={profile.contactNumber}
                  onChange={handleChange}
                  placeholder="Enter contact number"
                  required
                />
              </div>

              <div className="corporate-profile-field full-width">
                <label htmlFor="companyAddress">Company Address</label>
                <textarea
                  id="companyAddress"
                  name="companyAddress"
                  rows="4"
                  value={profile.companyAddress}
                  onChange={handleChange}
                  placeholder="Enter company address"
                  required
                />
              </div>
            </div>

            {message && (
              <p className="corporate-profile-message" role="status">
                {message}
              </p>
            )}

            <button className="corporate-profile-save" type="submit">
              <Save size={18} />
              Save Changes
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
