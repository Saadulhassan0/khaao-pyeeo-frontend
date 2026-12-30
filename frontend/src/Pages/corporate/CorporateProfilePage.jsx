import CompanyProfileForm from "./CompanyProfileForm";
import { useEffect, useState } from "react";

import { Building2 } from "lucide-react";
import "../../styles/layouts/customer.css";
import "../../styles/layouts/corporate.css";
import "../../styles/layouts/corporate-profile.css";
import CorporateSidebar from "./CorporateSidebar";
import { useAuth } from "../../context/useAuth";
import { apiRequest } from "../../services/apiClient";

const initialProfile = {
  companyName: "",
  representativeName: "",
  email: "",
  contactNumber: "",
  companyAddress: "",
  headcount: "",
};

export default function CorporateProfilePage() {
  const { user, refreshUser } = useAuth();

  const [profile, setProfile] = useState(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await apiRequest("/corporate/profile");

        if (active) {
          setProfile({
            ...initialProfile,
            ...result.data,
            email: user?.email || "",
            headcount: result.data?.headcount ?? "",
          });
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load company profile.");

          setProfile({
            ...initialProfile,
            email: user?.email || "",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [user?.email]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const result = await apiRequest("/corporate/profile", {
        method: "PUT",
        body: JSON.stringify({
          companyName: profile.companyName,
          representativeName: profile.representativeName,
          contactNumber: profile.contactNumber,
          companyAddress: profile.companyAddress,
          headcount: Number(profile.headcount),
        }),
      });

      setProfile((previous) => ({
        ...previous,
        ...result.data,
        email: user?.email || "",
      }));

      try {
        await refreshUser();
      } catch {}

      setMessage(result.message || "Company profile saved successfully.");
    } catch (err) {
      setError(err.message || "Unable to save company profile.");
    } finally {
      setSaving(false);
    }
  };

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    setMessage("");
    setError("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 1000000) {
      setError("Please select an image smaller than 1 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setUploadingPhoto(true);
        await apiRequest("/auth/me", {
          method: "PUT",
          body: JSON.stringify({ profileImage: reader.result }),
        });

        try {
          await refreshUser();
        } catch {}

        setMessage("Profile picture updated.");
      } catch (err) {
        setError(err.message || "Unable to update profile picture.");
      } finally {
        setUploadingPhoto(false);
        event.target.value = "";
      }
    };
    reader.onerror = () => {
      setError("Unable to read the selected image.");
      event.target.value = "";
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="customer-dashboard corporate-dashboard">
      <CorporateSidebar />

      <main className="customer-dashboard-content corporate-profile-content">
        <header className="corporate-profile-header">
          <div>
            <p>Corporate Account</p>
            <h1>Company Profile</h1>
            <span>Manage your company information.</span>
          </div>
          <Building2 size={38} />
        </header>

        <CompanyProfileForm
          user={user}
          profile={profile}
          loading={loading}
          saving={saving}
          uploadingPhoto={uploadingPhoto}
          message={message}
          error={error}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          handlePhotoChange={handlePhotoChange}
        />
      </main>
    </div>
  );
}
