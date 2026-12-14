
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  loginUser,
  registerUser,
  getCurrentUser,
  logoutUser,
} from "../services/authService";

// Share authentication and registration actions across the application.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore an existing session when the application starts.
  useEffect(() => {
    setUser(getCurrentUser());
    setLoading(false);
  }, []);

  // Sign in an existing account and update the shared user state.
  const login = (email, password) => {
    const result = loginUser(email, password);
    if (result.success) setUser(result.user);
    return result;
  };

  // Register and automatically sign in the new account.
  const register = (details) => {
    const result = registerUser(details);
    if (result.success) setUser(result.user);
    return result;
  };

  // End the session and clear the current user.
  const logout = () => {
    logoutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Provide a safe hook for pages that need authentication.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
