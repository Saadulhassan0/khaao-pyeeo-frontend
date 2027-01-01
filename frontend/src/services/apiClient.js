import {expire, syncClock} from "./sessionClock";
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const TOKEN_KEY = "khaaoPyeeoToken";
export const USER_KEY = "khaaoPyeeoUser";

// Share only concurrent reads. Never cache a response after it completes.
const inFlight = new Map();
export function apiRequest(path, options = {}) {
  const read = !options.method || options.method === "GET";
  if (!read) inFlight.clear();
  if (!read || Object.keys(options).length) return request(path, options);
  const key = (sessionStorage.getItem(TOKEN_KEY) || "") + "|" + path;
  if (inFlight.has(key)) return inFlight.get(key);
  const promise = request(path, options).finally(() => {
    if (inFlight.get(key) === promise) inFlight.delete(key);
  });
  inFlight.set(key, promise);
  return promise;
}

async function request(path, options) {
  const { token: tokenOverride, headers: customHeaders, ...fetchOptions } = options;

  const publicRead = !options.method && ["/plans", "/plans?summary=1",
    "/website-settings", "/website-settings?compact=1"].includes(path);
  const token = tokenOverride || (!publicRead && sessionStorage.getItem(TOKEN_KEY));

  const headers = {
    ...(fetchOptions.body ? { "Content-Type": "application/json" } : {}),
    ...customHeaders,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      headers,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    const message = options.method && options.method !== "GET"
      ? "Connection interrupted. Check whether the change was saved before retrying."
      : "Cannot reach the server. Check your connection and retry.";
    throw new Error(message, { cause: error });
  }
  const result = await response.json().catch(() => ({
    success: false, message: response.status === 429
      ? "Too many requests. Please wait before trying again."
      : "The server did not return a valid response. Please try again.",
  }));

  const skipSessionClearOn401 =
    path === "/auth/login" ||
    path === "/auth/google" ||
    (path === "/auth/change-password" && !result.expired) ||
    path === "/auth/google/complete-profile";

  if (
    response.status === 401 &&
    token &&
    sessionStorage.getItem(TOKEN_KEY) === token &&
    !skipSessionClearOn401
  ) {
    expire();
  }
  if (response.ok && result.session && !result.token && token && token===sessionStorage.getItem(TOKEN_KEY))
    syncClock(result.session);

  if (!response.ok || result.success === false) {
    throw Object.assign(new Error(result.message || "The server request failed."), {
      status: response.status,
    });
  }

  return result;
}
