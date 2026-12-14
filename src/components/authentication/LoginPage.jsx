
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Mail, Lock } from "lucide-react";
import "../../styles/components/authentication.css";

export default function LoginPage() {
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    // Demo only: connect authentication when the backend is ready.
    alert("Login form submitted. Backend authentication is not connected yet.");
  }

  return (
    <main className="auth-page">
      <header className="auth-topbar">
        <Link to="/" className="auth-brand">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO" />
          <span>KHAAO PYEEO</span>
        </Link>

        <nav className="auth-switch">
          <span>New here?</span>
          <Link to="/register">Sign Up</Link>
        </nav>
      </header>

      <section className="auth-card">
        <button className="auth-back" onClick={() => navigate("/")}>
          <ArrowLeft size={17} /> Back to Home
        </button>

        <div className="auth-logo">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO logo" />
          <h1>Welcome Back!</h1>
          <p>Sign in to continue to KHAAO PYEEO</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="login-email">Email or Phone</label>
          <div className="auth-input-wrap">
            <Mail size={18} />
            <input
              id="login-email"
              type="text"
              placeholder="Enter your email or phone"
              
            />
          </div>

          <label htmlFor="login-password">Password</label>
          <div className="auth-input-wrap">
            <Lock size={18} />
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              
            />
          </div>

          <div className="auth-forgot-row">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          <button className="auth-submit" type="submit">
            Login
          </button>
        </form>

        <p className="auth-bottom-text">
          Don't have an account? <Link to="/register">Sign Up</Link>
        </p>
      </section>
    </main>
  );
}
