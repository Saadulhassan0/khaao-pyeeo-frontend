
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";
import "../../styles/components/authentication.css";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

 function validateEmail(value) {
  if (!value.trim()) {
    return "Please enter your email address.";
  }

  if (!emailPattern.test(value.trim())) {
    return "Please enter your correct email address.";
  }

  return "";
}

  function handleEmailChange(value) {
    setEmail(value);
    if (error) setError(validateEmail(value));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const validationError = validateEmail(email);
    setError(validationError);

    if (validationError) return;

    alert("Password reset request submitted. Backend is not connected yet.");
  }

  return (
    <main className="auth-page">
      <header className="auth-topbar">
        <Link to="/" className="auth-brand">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO" />
          <span>KHAAO PYEEO</span>
        </Link>
        <nav className="auth-switch">
          <span>Remembered your password?</span>
          <Link to="/login">Sign In</Link>
        </nav>
      </header>

      <section className="auth-card">
        <Link to="/login" className="auth-back">
          <ArrowLeft size={17} /> Back to Login
        </Link>

        <div className="auth-logo">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO logo" />
          <h1>Forgot Password?</h1>
          <p>Enter your email address to request a password reset.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <label htmlFor="reset-email">Email Address</label>
          <div className={`auth-input-wrap ${error ? "auth-input-error" : ""}`}>
            <Mail size={18} />
            <input
              id="reset-email"
              type="email"
              value={email}
              onChange={(event) => handleEmailChange(event.target.value)}
              placeholder="Enter your registered email"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "reset-email-error" : undefined}
            />
          </div>
          {error && (
            <p id="reset-email-error" className="auth-field-error" role="alert">
              {error}
            </p>
          )}

          <button className="auth-submit" type="submit">
            Request Password Reset
          </button>
        </form>

        <p className="auth-bottom-text">
          Remembered it? <Link to="/login">Login</Link>
        </p>
      </section>
    </main>
  );
}
