import { useState } from "react";
import Field from "./Field";
import { openCheck, validEmail, phoneNumber } from "./checks";
import { Link, useNavigate, useLocation } from "react-router-dom";
import GoogleSignIn from "./GoogleSignIn";
import { useAccountRedirect } from "./useAccountRedirect";
import { useAuth } from "../../context/useAuth";
import "../../styles/components/authentication.css";
import "../../styles/components/login.css";

export default function LoginPage() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tried, attempt] = useState(false);
  const navigate = useNavigate(),
    location = useLocation();
  const id = email.trim();
  const emailError = !id
    ? "Enter your email or mobile number."
    : !validEmail(id) && !phoneNumber(id)
      ? "Enter a valid email or 11-digit mobile number."
      : "";
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const redirectUser = useAccountRedirect();
  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    attempt(true);
    if (emailError || !password) return;
    setLoading(true);

    try {
      const result = await login(email.trim(), password);
      if (result.pending) return openCheck(navigate, result, location.state?.from);
      redirectUser(result.user);
    } catch (error) {
      setMessage(error.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page login-page">
      <section className="auth-card login-card">
        <div className="auth-logo login-logo">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO logo" />
          <h1>Welcome Back</h1>
          <p>Sign in to your KHAAO PYEEO account.</p>
        </div>

        {location.state?.googleExpired && <p role="alert">Choose your Google account again to continue.</p>}
        {location.state?.reset && <p role="status">Password updated. Sign in again.</p>}
        <form noValidate onSubmit={handleSubmit} className="auth-form login-form">
          <Field
            id="loginEmail"
            label="Email or previously verified mobile"
            value={email}
            set={(v) => {
              setEmail(v);
              setMessage("");
            }}
            autoComplete="username"
            placeholder="Enter your email address"
            error={tried && emailError}
          />
          <Field
            id="loginPassword"
            label="Password"
            type="password"
            value={password}
            set={(v) => {
              setPassword(v);
              setMessage("");
            }}
            autoComplete="current-password"
            error={tried && !password && "Enter your password."}
          />
          <div className="auth-forgot-row">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          {message && (
            <p className="auth-error" role="alert">
              {message}
            </p>
          )}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Signing In..." : "Login"}
          </button>
        </form>

        <GoogleSignIn busy={loading} setBusy={setLoading} onError={setMessage} />
        <p className="auth-bottom-text">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </section>
    </main>
  );
}
