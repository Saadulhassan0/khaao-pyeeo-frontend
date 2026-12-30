import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CheckCircle, XCircle } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import { useAuth } from "../../context/useAuth";
import "../../styles/components/authentication.css";

export default function VerifyEmailPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [status, setStatus] = useState(token ? "loading" : "error"); // loading | success | error
  const [message, setMessage] = useState(token ? "" : "Missing verification link.");
  const pending = useRef(null);
  const userId = user?.id;

  useEffect(() => {
    if (!token) return;
    let active = true;

    async function verify() {
      try {
        if (pending.current?.token !== token)
          pending.current = {
            token,
            promise: apiRequest("/auth/verify-email", {
              method: "POST",
              body: JSON.stringify({ token }),
            }),
          };
        const result = await pending.current.promise;

        if (!active) return;

        setStatus("success");
        setMessage(result.message || "Email verified successfully.");

        if (userId && typeof refreshUser === "function") {
          try {
            await refreshUser();
          } catch {}
        }
      } catch (err) {
        if (!active) return;
        setStatus("error");
        setMessage(err.message || "This verification link is invalid or has expired.");
      }
    }

    verify();

    return () => {
      active = false;
    };
  }, [token, userId, refreshUser]);

  function goToDashboard() {
    if (user) {
      const role = user.role;
      navigate(role === "admin" ? "/admin" : role === "corporate" ? "/corporate" : "/customer", {
        replace: true,
      });
    } else {
      navigate("/login", { replace: true });
    }
  }

  return (
    <main className="auth-page">
      <header className="auth-topbar">
        <Link to="/" className="auth-brand">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO" />
          <span>KHAAO PYEEO</span>
        </Link>
        <nav className="auth-switch">
          <span>Need an account?</span>
          <Link to="/register">Sign Up</Link>
        </nav>
      </header>

      <section className="auth-card">
        <div className="auth-logo">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO logo" />
          <h1>Email Verification</h1>
        </div>

        {status === "loading" && <p className="auth-bottom-text">Verifying your email...</p>}

        {status === "success" && (
          <div className="verify-email-result">
            <p className="verify-email-success" role="status">
              <CheckCircle size={22} />
              {message}
            </p>
            <button type="button" className="auth-submit" onClick={goToDashboard}>
              {user ? "Go to Dashboard" : "Go to Login"}
            </button>
          </div>
        )}

        {status === "error" && (
          <div className="verify-email-result">
            <p className="verify-email-error" role="alert">
              <XCircle size={22} />
              {message}
            </p>
            <p className="auth-bottom-text">
              Sign in to your account and request a new verification email from your dashboard.
            </p>
            <Link to="/login" className="auth-submit">
              Back to Login
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
