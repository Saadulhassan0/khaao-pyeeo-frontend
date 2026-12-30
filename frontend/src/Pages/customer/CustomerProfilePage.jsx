import CustomerProfileDashboardContent from "./CustomerProfileDashboardContent";
import { useState } from "react";
import { apiRequest } from "../../services/apiClient";
import CustomerSidebar from "./CustomerSidebar";
import "../../styles/layouts/customer.css";
import "../../styles/components/customer-profile.css";
import { useAuth } from "../../context/useAuth";

const getInitialProfile = (user) => ({
  fullName: user?.name || "Customer Name",
  username: user?.email?.split("@")[0] || "customer123",
  email: user?.email || "customer@khaaopyeeo.com",
  phone: user?.phone || "",
});

export default function CustomerProfilePage() {
  const { user, refreshUser } = useAuth();

  const [profile, setProfile] = useState(() => getInitialProfile(user));
  const [profileMessage, setProfileMessage] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  function handleProfileChange(event) {
    const { name, value } = event.target;
    setProfile((previous) => ({ ...previous, [name]: value }));
    setProfileMessage("");
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setProfileMessage("");

    try {
      await apiRequest("/auth/me", {
        method: "PUT",
        body: JSON.stringify({
          name: profile.fullName,
          phone: profile.phone,
        }),
      });

      try {
        await refreshUser();
      } catch {}

      setProfileMessage("Profile changes saved successfully.");
    } catch (error) {
      setProfileMessage(error.message || "Unable to save profile.");
    }
  }

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    setProfileMessage("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setProfileMessage("Please select an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 1000000) {
      setProfileMessage("Please select an image smaller than 1 MB.");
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

        setProfileMessage("Profile picture updated.");
      } catch (error) {
        setProfileMessage(error.message || "Unable to update profile picture.");
      } finally {
        setUploadingPhoto(false);
        event.target.value = "";
      }
    };
    reader.onerror = () => {
      setProfileMessage("Unable to read the selected image.");
      event.target.value = "";
    };
    reader.readAsDataURL(file);
  }

  return (
    <main className="customer-dashboard">
      <CustomerSidebar />

      <CustomerProfileDashboardContent
        user={user}
        profile={profile}
        profileMessage={profileMessage}
        uploadingPhoto={uploadingPhoto}
        handleProfileChange={handleProfileChange}
        handleProfileSubmit={handleProfileSubmit}
        handlePhotoChange={handlePhotoChange}
      />
    </main>
  );
}
