import { apiRequest } from "./apiClient.js";

export async function fetchPublicWebsiteSettings(full = false) {
  const result = await apiRequest("/website-settings" + (full ? "" : "?compact=1"));

  return result.settings || {};
}

export async function fetchAdminWebsiteSettings() {
  const result = await apiRequest("/admin/website-settings");

  return result.settings || {};
}

export async function saveAdminWebsiteSettings(settings) {
  const result = await apiRequest("/admin/website-settings", {
    method: "PUT",
    body: JSON.stringify(settings),
  });

  return result.settings || settings;
}
