import SecurityForm from "../authentication/SecurityForm";
import { Building2, Save, Camera } from "lucide-react";

export default function CompanyProfileForm({
  user,
  profile,
  loading,
  saving,
  uploadingPhoto,
  message,
  error,
  handleChange,
  handleSubmit,
  handlePhotoChange,
}) {
  return (
    <section className="corporate-profile-card">
      <div className="corporate-profile-identity">
        <div className="corporate-profile-avatar">
          {user?.profileImage ? (
            <img src={user.profileImage} alt="Profile" />
          ) : (
            <Building2 size={30} />
          )}
        </div>
        <div>
          <h2>{profile.companyName || user?.corporateProfile?.companyName || "Company Profile"}</h2>
          <label className="corporate-photo-upload">
            <Camera size={17} />
            {uploadingPhoto ? "Uploading..." : "Upload Profile Picture"}
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              disabled={uploadingPhoto}
            />
          </label>
        </div>
      </div>

      <div className="corporate-profile-title">
        <Building2 size={24} />
        <h2>Company Information</h2>
      </div>

      {loading ? (
        <p>Loading company profile...</p>
      ) : (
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
              <input id="email" name="email" type="email" value={profile.email} readOnly />
            </div>

            <div className="corporate-profile-field">
              <label htmlFor="contactNumber">Contact Number</label>
              <input
                id="contactNumber"
                readOnly
                name="contactNumber"
                type="tel"
                value={profile.contactNumber}
                onChange={handleChange}
                placeholder="Enter contact number"
                required
              />
            </div>

            <div className="corporate-profile-field">
              <label htmlFor="headcount">Number of Employees</label>
              <input
                id="headcount"
                name="headcount"
                type="number"
                min="3"
                step="1"
                value={profile.headcount}
                onChange={handleChange}
                placeholder="Minimum 3 employees"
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

          {error && (
            <p className="corporate-profile-message" role="alert">
              {error}
            </p>
          )}

          <button className="corporate-profile-save" type="submit" disabled={saving}>
            <Save size={18} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}
      <SecurityForm />
    </section>
  );
}
