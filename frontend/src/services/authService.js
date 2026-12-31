import {clearPrivateState} from "./tabSession";
import {stopClock,syncClock} from "./sessionClock";
import { apiRequest, TOKEN_KEY, USER_KEY } from "./apiClient";

function normalizeUser(user) {
  return {
    ...user,
    id: user.id || user._id,
    role:
      user.role === "admin"
        ? "admin"
        : user.accountType === "corporate"
          ? "corporate"
          : "individual",
  };
}

export function saveSession(token, user, session) {
  syncClock(session);
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(normalizeUser(user)));
  return normalizeUser(user);
}

export async function loginUser(email, password) {
  const result = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (result.pending) return result;
  return {
    success: true,
    user: saveSession(result.token, result.user,result.session),
  };
}

export async function registerUser(details) {
  const result = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(details),
  });

  if (result.pending) return result;
  return {
    success: true,
    user: saveSession(result.token, result.user,result.session),
  };
}

export async function googleLoginUser(credential) {
  const result = await apiRequest("/auth/google", {
    method: "POST",
    body: JSON.stringify(typeof credential === "string" ? {credential} : credential),
  });

  if (result.profileRequired) {
    return {
      success: true,
      profileRequired: true,
      profileToken: result.profileToken,
      googleProfile: result.googleProfile,
    };
  }

  if (result.pending) return result;
  return {
    success: true,
    user: saveSession(result.token, result.user,result.session),
  };
}

export async function completeGoogleProfile(details, profileToken) {
  const result = await apiRequest("/auth/google/complete-profile", {
    method: "POST",
    token: profileToken,
    body: JSON.stringify(details),
  });

  if (result.pending) return result;
  return {
    success: true,
    user: saveSession(result.token, result.user,result.session),
  };
}

export async function fetchCurrentUser() {
  const token = sessionStorage.getItem(TOKEN_KEY);
  const result = await apiRequest("/auth/me");
  if (!token || token !== sessionStorage.getItem(TOKEN_KEY)) throw new Error("Session changed.");
  const user = normalizeUser(result.user || result.data);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export function getCurrentUser() {
  try {
    const saved = sessionStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function logoutUser() {
  stopClock();
  clearPrivateState();
}

export async function forgotPassword(email) {
  const result = await apiRequest("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
  return result;
}

export async function resetPassword(token, newPassword) {
  const result = await apiRequest("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, newPassword }),
  });
  return result;
}
