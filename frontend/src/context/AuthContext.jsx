import { useCallback, useEffect, useState } from "react";

import {
  loginUser,
  saveSession,
  registerUser,
  googleLoginUser,
  completeGoogleProfile,
  fetchCurrentUser,
  logoutUser,
} from "../services/authService";
import { apiRequest, TOKEN_KEY } from "../services/apiClient";

import { AuthContext } from "./useAuth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      return;
    }

    let active = true;

    fetchCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((error) => {
        if (!active) return;
        if ([401, 403].includes(error.status)) logoutUser();
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleAuthExpired() {
      setUser(null);
    }
    window.addEventListener("khaaoPyeeoAuthExpired", handleAuthExpired);
    return () => {
      window.removeEventListener("khaaoPyeeoAuthExpired", handleAuthExpired);
    };
  }, []);

  useEffect(() => {
    const sync = (e) => {
      if (e.key === TOKEN_KEY || e.key === null) window.location.reload();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const login = async (email, password) => {
    const result = await loginUser(email, password);
    if (result.user) setUser(result.user);
    return result;
  };

  const register = async (details) => {
    const result = await registerUser(details);
    if (result.user) setUser(result.user);
    return result;
  };

  const googleLogin = async (credential) => {
    const result = await googleLoginUser(credential);
    if (result.user) setUser(result.user);
    return result;
  };

  const finishGoogleProfile = async (details, profileToken) => {
    const result = await completeGoogleProfile(details, profileToken);
    if (result.user) setUser(result.user);
    return result;
  };

  const refreshUser = useCallback(async () => {
    const currentUser = await fetchCurrentUser();
    setUser(currentUser);
    return currentUser;
  }, []);

  const logout = () => {
    if (user && localStorage.getItem(TOKEN_KEY))
      void apiRequest("/auth/logout", { method: "POST", keepalive: true }).catch(() => {});
    logoutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        googleLogin,
        finishGoogleProfile,
        refreshUser,
        acceptVerification(result) {
          const account = saveSession(result.token, result.user);
          setUser(account);
          return account;
        },
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
