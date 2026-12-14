
import { MOCK_USERS } from "../data/users/mockUsers";

// Separate storage keys for registered accounts and active sessions.
const SESSION_KEY = "khaaoPyeeoUser";
const REGISTERED_USERS_KEY = "khaaoPyeeoRegisteredUsers";

// Read accounts created through the public registration page.
function getRegisteredUsers() {
  try {
    return JSON.parse(localStorage.getItem(REGISTERED_USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

// Save a new Individual or Corporate account.
export function registerUser(details) {
  const email = details.email.trim().toLowerCase();

  // Never allow public registration to create an Admin account.
  if (!["individual", "corporate"].includes(details.role)) {
    return { success: false, message: "Invalid account type." };
  }

  // Check demo accounts and previously registered accounts.
  const allUsers = [...MOCK_USERS, ...getRegisteredUsers()];
  const exists = allUsers.some(
    (user) => user.email.toLowerCase() === email
  );

  if (exists) {
    return {
      success: false,
      message: "This email is already registered. Please sign in.",
    };
  }

  // Create a unique frontend account record.
  const newUser = {
    ...details,
    id: `USR-${Date.now()}`,
    email,
    createdAt: new Date().toISOString(),
  };

  try {
    const users = getRegisteredUsers();
    localStorage.setItem(
      REGISTERED_USERS_KEY,
      JSON.stringify([...users, newUser])
    );

    // Keep the password out of the active login session.
    const { password, ...safeUser } = newUser;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));

    return { success: true, user: safeUser };
  } catch {
    return {
      success: false,
      message: "Unable to save this account in browser storage.",
    };
  }
}

// Match login credentials against demo and registered accounts.
export function loginUser(email, password) {
  const allUsers = [...MOCK_USERS, ...getRegisteredUsers()];
  const user = allUsers.find(
    (item) =>
      item.email.toLowerCase() === email.trim().toLowerCase() &&
      item.password === password
  );

  if (!user) {
    return {
      success: false,
      message: "Invalid email address or password.",
    };
  }

  const { password: userPassword, ...safeUser } = user;
  localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));

  return { success: true, user: safeUser };
}

// Restore the current browser session when the app reloads.
export function getCurrentUser() {
  try {
    const savedUser = localStorage.getItem(SESSION_KEY);
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

// Clear the active session during logout.
export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}
