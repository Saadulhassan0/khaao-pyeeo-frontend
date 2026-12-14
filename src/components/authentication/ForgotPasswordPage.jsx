
import { Link } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";
import "../../styles/components/authentication.css";

export default function ForgotPasswordPage() {
  function handleSubmit(event) {
    event.preventDefault();
    // Demo only: password recovery needs a backend or email service.
    alert("Password reset request submitted. Password recovery is not connected yet.");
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

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="reset-email">Email Address</label>
          <div className="auth-input-wrap">
            <Mail size={18} />
            <input
              id="reset-email"
              type="email"
              placeholder="Enter your registered email"
              required
            />
          </div>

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
