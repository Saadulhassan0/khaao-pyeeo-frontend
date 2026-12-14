
import { useEffect, useState } from "react";
import {
  UserRound,
  Save,
  Camera,
  LockKeyhole,
} from "lucide-react";

// Import the shared customer sidebar and existing page styles.
import CustomerSidebar from "./CustomerSidebar";
import "../../styles/layouts/customer.css";
import "../../styles/components/customer-profile.css";

// Read the logged-in customer's account information.
import { useAuth } from "../../context/AuthContext";

// Create default profile values from the current account.
const getInitialProfile = (user) => ({
  fullName: user?.name || "Customer Name",
  username: user?.email?.split("@")[0] || "customer123",
  email: user?.email || "customer@khaaopyeeo.com",
  phone: user?.phone || "",
});

// Keep each customer's saved profile separate.
const getProfileKey = (user) =>
  `khaaoPyeeo_customerProfile_${user?.id || user?.email || "guest"}`;

export default function CustomerProfilePage() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(() => getInitialProfile(user));
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  // Password fields remain a frontend-only demonstration.
  const [passwords, setPasswords] = useState({
    current: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Load the saved profile when the logged-in account changes.
  useEffect(() => {
    const defaults = getInitialProfile(user);

    try {
      const saved = localStorage.getItem(getProfileKey(user));
      setProfile(saved ? { ...defaults, ...JSON.parse(saved) } : defaults);
    } catch {
      setProfile(defaults);
    }

    setProfileMessage("");
  }, [user?.id, user?.email, user?.name, user?.phone]);

  // Update profile fields and clear the previous save message.
  function handleProfileChange(event) {
    const { name, value } = event.target;
    setProfile((previous) => ({ ...previous, [name]: value }));
    setProfileMessage("");
  }

  // Persist profile details in this browser.
  function handleProfileSubmit(event) {
    event.preventDefault();

    try {
      localStorage.setItem(getProfileKey(user), JSON.stringify(profile));
      setProfileMessage("Profile changes saved successfully.");
    } catch {
      setProfileMessage("Unable to save profile. Check browser storage.");
    }
  }

  // Update password form fields.
  function handlePasswordChange(event) {
    const { name, value } = event.target;
    setPasswords((previous) => ({ ...previous, [name]: value }));
    setPasswordMessage("");
  }

  // Validate the password form without changing login credentials.
  function handlePasswordSubmit(event) {
    event.preventDefault();

    if (
      !passwords.current ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      setPasswordMessage("Please complete all password fields.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordMessage("New passwords do not match.");
      return;
    }

    setPasswordMessage("Password update simulated successfully.");
    setPasswords({
      current: "",
      newPassword: "",
      confirmPassword: "",
    });
  }

  return (
    <main className="customer-dashboard">
      {/* Show the shared customer navigation sidebar. */}
      <CustomerSidebar />

      <section className="customer-dashboard-content">
        <header className="customer-welcome">
          <h1>My Profile</h1>
          <p>Manage your personal information and account details.</p>
        </header>

        {/* Display the customer's profile identity. */}
        <section className="customer-profile-card">
          <div className="customer-profile-heading">
            <div className="customer-profile-avatar">
              <UserRound size={35} />
            </div>
            <div>
              <h2>{profile.fullName}</h2>
              <p>Customer Account</p>
            </div>
          </div>

          {/* Keep the existing profile-picture upload interface. */}
          <label className="customer-photo-upload">
            <Camera size={17} />
            Upload Profile Picture
            <input type="file" accept="image/*" />
          </label>
        </section>

        {/* Save personal details separately from password actions. */}
        <form
          className="customer-profile-card customer-profile-form"
          onSubmit={handleProfileSubmit}
        >
          <h2>Personal Information</h2>

          <div className="customer-profile-grid">
            <label>
              Full Name
              <input
                name="fullName"
                value={profile.fullName}
                onChange={handleProfileChange}
                required
              />
            </label>

            <label>
              Username
              <input
                name="username"
                value={profile.username}
                onChange={handleProfileChange}
                required
              />
            </label>

            <label>
              Email Address
              <input
                type="email"
                name="email"
                value={profile.email}
                onChange={handleProfileChange}
                required
              />
            </label>

            <label>
              Contact Number
              <input
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleProfileChange}
                placeholder="Enter your contact number"
              />
            </label>
          </div>

          <button className="customer-profile-button" type="submit">
            <Save size={17} />
            Save Changes
          </button>

          {profileMessage && (
            <p className="customer-profile-message" role="status">
              {profileMessage}
            </p>
          )}
        </form>

        {/* Keep password validation as a frontend-only demonstration. */}
        <form
          className="customer-profile-card customer-profile-form"
          onSubmit={handlePasswordSubmit}
        >
          <h2>
            <LockKeyhole size={20} />
            Update Password
          </h2>

          <div className="customer-password-fields">
            <label>
              Current Password
              <input
                type="password"
                name="current"
                value={passwords.current}
                onChange={handlePasswordChange}
                required
              />
            </label>

            <label>
              New Password
              <input
                type="password"
                name="newPassword"
                value={passwords.newPassword}
                onChange={handlePasswordChange}
                required
              />
            </label>

            <label>
              Confirm New Password
              <input
                type="password"
                name="confirmPassword"
                value={passwords.confirmPassword}
                onChange={handlePasswordChange}
                required
              />
            </label>
          </div>

          <button className="customer-profile-button" type="submit">
            Update Password
          </button>

          {passwordMessage && (
            <p className="customer-profile-message" role="status">
              {passwordMessage}
            </p>
          )}
        </form>
      </section>
    </main>
  );
}
