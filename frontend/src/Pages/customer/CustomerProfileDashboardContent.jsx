import SecurityForm from "../authentication/SecurityForm";
import { UserRound, Save, Camera } from "lucide-react";

export default function CustomerProfileDashboardContent({
  user,
  profile,
  profileMessage,
  uploadingPhoto,
  handleProfileChange,
  handleProfileSubmit,
  handlePhotoChange,
}) {
  return (
    <section className="customer-dashboard-content">
      <header className="customer-welcome">
        <h1>My Profile</h1>
        <p>Manage your personal information and account details.</p>
      </header>

      <section className="customer-profile-card">
        <div className="customer-profile-heading">
          <div className="customer-profile-avatar">
            {user?.profileImage ? (
              <img src={user.profileImage} alt="Profile" />
            ) : (
              <UserRound size={35} />
            )}
          </div>
          <div>
            <h2>{profile.fullName}</h2>
            <p>Customer Account</p>
          </div>
        </div>

        <label className="customer-photo-upload">
          <Camera size={17} />
          {uploadingPhoto ? "Uploading..." : "Upload Profile Picture"}
          <input
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            disabled={uploadingPhoto}
          />
        </label>
      </section>

      <form className="customer-profile-card customer-profile-form" onSubmit={handleProfileSubmit}>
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
              readOnly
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
              readOnly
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
              readOnly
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

      <SecurityForm />
    </section>
  );
}
