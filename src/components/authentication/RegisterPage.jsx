
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, User, Mail, Phone, Lock } from "lucide-react";
import "../../styles/components/authentication.css";

export default function RegisterPage() {
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    // Demo only: registration is not connected to a backend.
    alert("Registration form submitted. Backend registration is not connected yet.");
  }

  return (
    <main className="auth-page">
      <header className="auth-topbar">
        <Link to="/" className="auth-brand">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO" />
          <span>KHAAO PYEEO</span>
        </Link>

        <nav className="auth-switch">
          <span>Already registered?</span>
          <Link to="/login">Sign In</Link>
        </nav>
      </header>

      <section className="auth-card auth-register-card">
        <button className="auth-back" onClick={() => navigate("/login")}>
          <ArrowLeft size={17} /> Back to Login
        </button>

        <div className="auth-logo">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO logo" />
          <h1>Create Your Account</h1>
          <p>Register to enjoy homemade meals</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="register-name">Full Name</label>
          <div className="auth-input-wrap">
            <User size={18} />
            <input id="register-name" type="text" placeholder="Enter your full name"  />
          </div>

          <label htmlFor="register-email">Email</label>
          <div className="auth-input-wrap">
            <Mail size={18} />
            <input id="register-email" type="email" placeholder="Enter your email" />
          </div>

          <label htmlFor="register-phone">Phone Number</label>
          <div className="auth-input-wrap">
            <Phone size={18} />
            <input id="register-phone" type="tel" placeholder="Enter your phone number"  />
          </div>

          <label htmlFor="register-password">Password</label>
          <div className="auth-input-wrap">
            <Lock size={18} />
            <input id="register-password" type="password" placeholder="Create a password"  />
          </div>

          <button className="auth-submit" type="submit">
            Register
          </button>
        </form>

        <p className="auth-bottom-text">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </section>
    </main>
  );
}
