
// React state controls the form values, validation messages, and password visibility.
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "../../styles/components/authentication.css";

// This pattern checks the basic format of an email address.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  // Get the login function from the authentication context.
  const { login } = useAuth();
  const navigate = useNavigate();

  // Store the entered email, password, validation errors, and visibility state.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  // Validate the email before attempting login.
  function validateEmail(value) {
    if (!value.trim()) return "Please enter your email address.";
    if (!emailPattern.test(value.trim())) {
      return "Please enter your correct email address.";
    }
    return "";
  }

  // Validate that the password field is not empty.
  function validatePassword(value) {
    return value.trim() ? "" : "Please enter your password.";
  }

  // Update email and refresh its validation message when necessary.
  function handleEmailChange(value) {
    setEmail(value);

    if (errors.email) {
      setErrors((previous) => ({
        ...previous,
        email: validateEmail(value),
      }));
    }
  }

  // Update password and refresh its validation message when necessary.
  function handlePasswordChange(value) {
    setPassword(value);

    if (errors.password) {
      setErrors((previous) => ({
        ...previous,
        password: validatePassword(value),
      }));
    }
  }

  // Validate credentials, sign in, and redirect according to the account role.
  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {
      email: validateEmail(email),
      password: validatePassword(password),
    };

    setErrors(nextErrors);

    if (nextErrors.email || nextErrors.password) return;

    const result = login(email.trim(), password);

    if (!result.success) {
      setErrors({ form: result.message });
      return;
    }

    // These destinations match the landing routes in the updated AppRoutes.jsx.
    const destinations = {
      individual: "/customer",
      corporate: "/corporate",
      admin: "/admin",
    };

    navigate(destinations[result.user.role] || "/");
  }

  return (
    <main className="auth-page">
      {/* Top navigation contains the brand and registration link. */}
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

      {/* Login card contains the form and account instructions. */}
      <section className="auth-card">
        <Link to="/" className="auth-back">
          <ArrowLeft size={17} /> Back to Home
        </Link>

        <div className="auth-logo">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO logo" />
          <h1>Welcome Back!</h1>
          <p>Sign in to continue to KHAAO PYEEO</p>
        </div>

        {/* noValidate allows the custom validation messages to be displayed. */}
        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <label htmlFor="login-email">Email Address</label>

          <div className={`auth-input-wrap ${errors.email ? "auth-input-error" : ""}`}>
            <Mail size={18} />
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => handleEmailChange(event.target.value)}
              placeholder="Enter your email address"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "login-email-error" : undefined}
            />
          </div>

          {errors.email && (
            <p id="login-email-error" className="auth-field-error" role="alert">
              {errors.email}
            </p>
          )}

          <label htmlFor="login-password">Password</label>

          {/* Password visibility is controlled by the eye button. */}
          <div className={`auth-input-wrap ${errors.password ? "auth-input-error" : ""}`}>
            <Lock size={18} />

            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => handlePasswordChange(event.target.value)}
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "login-password-error" : undefined}
            />

            <button
              type="button"
              className="auth-password-toggle"
              onClick={() => setShowPassword((previous) => !previous)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {errors.password && (
            <p id="login-password-error" className="auth-field-error" role="alert">
              {errors.password}
            </p>
          )}

          <div className="auth-forgot-row">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          {/* Display an authentication error if the credentials do not match. */}
          {errors.form && (
            <p className="auth-error" role="alert">{errors.form}</p>
          )}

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
