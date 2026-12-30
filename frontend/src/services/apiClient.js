export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const TOKEN_KEY = "khaaoPyeeoToken";
export const USER_KEY = "khaaoPyeeoUser";

export async function apiRequest(path, options = {}) {
  const { token: tokenOverride, headers: customHeaders, ...fetchOptions } = options;

  const token = tokenOverride || localStorage.getItem(TOKEN_KEY);

  const headers = {
    ...(fetchOptions.body ? { "Content-Type": "application/json" } : {}),
    ...customHeaders,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...fetchOptions,
    headers,
  });

  const result = await response.json().catch(() => ({}));

  const skipSessionClearOn401 =
    path === "/auth/login" ||
    path === "/auth/google" ||
    path === "/auth/change-password" ||
    path === "/auth/google/complete-profile";

  if (
    response.status === 401 &&
    token &&
    localStorage.getItem(TOKEN_KEY) === token &&
    !skipSessionClearOn401
  ) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("khaaoPyeeoAuthExpired"));
    }
  }

  if (!response.ok || result.success === false) {
    throw Object.assign(new Error(result.message || "The server request failed."), {
      status: response.status,
    });
  }

  return result;
}
