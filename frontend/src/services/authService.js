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

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(normalizeUser(user)));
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
    user: saveSession(result.token, result.user),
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
    user: saveSession(result.token, result.user),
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
    user: saveSession(result.token, result.user),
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
    user: saveSession(result.token, result.user),
  };
}

export async function fetchCurrentUser() {
  const result = await apiRequest("/auth/me");
  const user = normalizeUser(result.user || result.data);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export function getCurrentUser() {
  try {
    const saved = localStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function logoutUser() {
  sessionStorage.removeItem("kp-check");
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem("khaaoPyeeoCustomerCart");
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
