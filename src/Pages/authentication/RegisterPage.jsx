
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, User, Mail, Phone, Lock, Eye, EyeOff, Building2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "../../styles/components/authentication.css";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  // Only Individual and Corporate registration are publicly available.
  const [role, setRole] = useState("individual");
  const [form, setForm] = useState({
    name: "", email: "", phone: "", password: "",
    companyName: "", representativeName: "", companyAddress: "",
  });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Keep all registration fields in one state object.
  function change(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError("");
  }

  // Validate common fields and account-type-specific information.
  function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim() ||
        !form.phone.trim() || !form.password) {
      setError("Please complete all required fields.");
      return;
    }

    if (!emailPattern.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (role === "corporate" &&
        (!form.companyName.trim() || !form.representativeName.trim() ||
         !form.companyAddress.trim())) {
      setError("Please complete all company information.");
      return;
    }

    // The role is assigned here; users cannot select Admin.
    const result = register({
      name: role === "corporate" ? form.representativeName.trim() : form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
      role,
      ...(role === "corporate" && {
        companyName: form.companyName.trim(),
        representativeName: form.representativeName.trim(),
        companyAddress: form.companyAddress.trim(),
      }),
    });

    if (!result.success) {
      setError(result.message);
      return;
    }

    // Send the newly registered user to their own dashboard.
    navigate(role === "corporate" ? "/corporate" : "/customer");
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
        <Link to="/login" className="auth-back">
          <ArrowLeft size={17} /> Back to Login
        </Link>

        <div className="auth-logo">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="KHAAO PYEEO logo" />
          <h1>Create Your Account</h1>
          <p>Choose the account that describes you.</p>
        </div>

        {/* Account type determines the role and registration fields. */}
        <div className="auth-form">
          <label>Account Type</label>
          <div style={{ display: "flex", gap: 12 }}>
            <button type="button" className="auth-submit"
              style={{ opacity: role === "individual" ? 1 : 0.55 }}
              onClick={() => { setRole("individual"); setError(""); }}>
              <User size={17} /> Individual
            </button>
            <button type="button" className="auth-submit"
              style={{ opacity: role === "corporate" ? 1 : 0.55 }}
              onClick={() => { setRole("corporate"); setError(""); }}>
              <Building2 size={17} /> Corporate
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {role === "individual" ? (
              <>
                <label htmlFor="reg-name">Full Name</label>
                <div className="auth-input-wrap">
                  <User size={18} />
                  <input id="reg-name" value={form.name}
                    onChange={(e) => change("name", e.target.value)}
                    placeholder="Enter your full name" />
                </div>
              </>
            ) : (
              <>
                <label htmlFor="reg-company">Company Name</label>
                <div className="auth-input-wrap">
                  <Building2 size={18} />
                  <input id="reg-company" value={form.companyName}
                    onChange={(e) => change("companyName", e.target.value)}
                    placeholder="Enter company name" />
                </div>
                <label htmlFor="reg-representative">Representative Name</label>
                <div className="auth-input-wrap">
                  <User size={18} />
                  <input id="reg-representative" value={form.representativeName}
                    onChange={(e) => change("representativeName", e.target.value)}
                    placeholder="Authorized representative" />
                </div>
                <label htmlFor="reg-address">Company Address</label>
                <div className="auth-input-wrap">
                  <Building2 size={18} />
                  <input id="reg-address" value={form.companyAddress}
                    onChange={(e) => change("companyAddress", e.target.value)}
                    placeholder="Company address" />
                </div>
              </>
            )}

            <label htmlFor="reg-email">Email Address</label>
            <div className="auth-input-wrap">
              <Mail size={18} />
              <input id="reg-email" type="email" value={form.email}
                onChange={(e) => change("email", e.target.value)}
                placeholder="Enter email address" />
            </div>

            <label htmlFor="reg-phone">Phone Number</label>
            <div className="auth-input-wrap">
              <Phone size={18} />
              <input id="reg-phone" type="tel" value={form.phone}
                onChange={(e) => change("phone", e.target.value)}
                placeholder="Enter phone number" />
            </div>

            <label htmlFor="reg-password">Password</label>
            <div className="auth-input-wrap">
              <Lock size={18} />
              <input id="reg-password" type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => change("password", e.target.value)}
                placeholder="Create at least 8 characters" />
              <button type="button" className="auth-password-toggle"
                onClick={() => setShowPassword((value) => !value)}>
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" type="submit">Create Account</button>
          </form>
        </div>

        <p className="auth-bottom-text">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </section>
    </main>
  );
}
