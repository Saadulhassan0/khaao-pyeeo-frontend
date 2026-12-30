import { apiRequest } from "./apiClient";

export const fetchEmailSettings = async () => {
  const response = await apiRequest("/admin/email-settings");

  return response.data;
};

export const saveEmailSettings = async (settings) => {
  const response = await apiRequest("/admin/email-settings", {
    method: "PUT",
    body: JSON.stringify(settings),
  });

  return response.data;
};

export const sendEmailTest = async (recipient) => {
  return apiRequest("/admin/email-settings/test", {
    method: "POST",
    body: JSON.stringify({ recipient }),
  });
};
