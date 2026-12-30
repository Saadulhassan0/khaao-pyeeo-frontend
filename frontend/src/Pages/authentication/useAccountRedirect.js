import { useNavigate, useLocation } from "react-router-dom";
export function useAccountRedirect() {
  const navigate = useNavigate(),
    location = useLocation();
  return function redirectUser(user) {
    if (user.role === "admin") {
      navigate("/admin", { replace: true });
      return;
    }
    const requestedPath = location.state?.from?.pathname;
    if (
      requestedPath &&
      requestedPath.startsWith("/") &&
      (!requestedPath.startsWith("/admin") || user.role === "admin") &&
      (!requestedPath.startsWith("/customer") || user.role === "individual") &&
      (!requestedPath.startsWith("/corporate") || user.role === "corporate") &&
      !requestedPath.startsWith("//")
    ) {
      navigate(
        requestedPath + (location.state.from.search || "") + (location.state.from.hash || ""),
        { replace: true },
      );
      return;
    }

    if (user.role === "corporate") {
      navigate("/corporate", { replace: true });
    } else {
      navigate("/customer", { replace: true });
    }
  };
}
