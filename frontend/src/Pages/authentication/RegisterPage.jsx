import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import Field from "./Field";
import GoogleSignIn from "./GoogleSignIn";
import {
  openCheck,
  validEmail,
  phoneNumber,
  mobileError,
  passwordRule,
  validPassword,
  digits,
} from "./checks";

import { useAccountRedirect } from "./useAccountRedirect";
const allowGooglePassword = import.meta.env.VITE_GOOGLE_OPTIONAL_PASSWORD === "true";

export default function RegisterPage() {
  const location = useLocation();
  // A switch from manual registration to Google must discard the previous form.
  return <RegistrationForm key={location.key} />;
}
function RegistrationForm() {
  const redirect = useAccountRedirect();
  const location = useLocation(),
    navigate = useNavigate();
  const google = location.pathname === "/complete-profile";
  const { googleProfile, profileToken } = location.state || {};
  const { register, finishGoogleProfile } = useAuth();
  const [addPassword, choosePassword] = useState(false);
  const needsPassword = !google || (allowGooglePassword && addPassword);
  const [form, set] = useState({
    accountType: "individual",
    name: googleProfile?.name || "",
    representativeName: googleProfile?.name || "",
    email: googleProfile?.email || "",
  });
  const [tried, attempt] = useState(false),
    [busy, setBusy] = useState(false),
    [message, notify] = useState("");
  if (google && (!validEmail(googleProfile?.email || "") || !profileToken))
    return <Navigate to="/login" replace state={{googleExpired:true}} />;
  const office = form.accountType === "corporate";
  const errors = {};
  for (const key of office ? ["companyName", "representativeName", "companyAddress"] : ["name"]) {
    if (!form[key]?.trim()) errors[key] = "Please fill in this field.";
  }
  if (office && !(Number(form.headcount) >= 3)) errors.headcount = "Enter at least 3 people.";
  if (!validEmail(form.email.trim())) errors.email = "Enter a valid email address.";
  if (!phoneNumber(form.phone)) errors.phone = mobileError;
  if (needsPassword && !validPassword(form.password)) errors.password = passwordRule;
  if (needsPassword && (!form.confirmPassword || form.confirmPassword !== form.password))
    errors.confirmPassword = form.confirmPassword
      ? "Passwords do not match."
      : "Confirm your password.";
  function change(key, value) {
    notify("");
    set({ ...form, [key]: key === "headcount" ? digits(value, 6) : value });
  }
  function field(key, label, id = key, type = "text", props = {}) {
    return (
      <Field
        id={id}
        label={label}
        type={type}
        value={form[key] || ""}
        set={(v) => change(key, v)}
        error={tried && errors[key]}
        {...props}
      />
    );
  }
  async function submit(e) {
    e.preventDefault();
    attempt(true);
    notify("");
    if (busy || Object.keys(errors).length) return;
    setBusy(true);
    try {
      const data = { ...form };
      delete data.confirmPassword;
      if (!needsPassword) delete data.password;
      const result = google ? await finishGoogleProfile(data, profileToken) : await register(data);
      if (result.pending) openCheck(navigate, result, location.state?.from);
      else redirect(result.user);
    } catch (err) {
      notify(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-logo">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="Khao Piyo" />
          <h1>{google ? "Finish your profile" : "Create an account"}</h1>
          <p>Choose who you’re ordering for.</p>
        </div>
        <form className="auth-form" noValidate onSubmit={submit}>
          <label htmlFor="accountType">Account type</label>
          <select
            className="kp-choices"
            id="accountType"
            value={form.accountType}
            onChange={(e) => change("accountType", e.target.value)}
          >
            <option value="individual">Individual</option>
            <option value="corporate">Corporate</option>
          </select>
          {office ? (
            <>
              {field("companyName", "Company name")}
              {field("representativeName", "Representative name")}
              {field("companyAddress", "Company address")}
              {field("headcount", "Number of people", "headcount", "text", {
                inputMode: "numeric",
              })}
            </>
          ) : (
            field("name", "Full name", google ? "fullName" : "registerName")
          )}
          {field("email", "Email address", "registerEmail", "email", {
            readOnly: google,
            ...(google ? {value:googleProfile.email, set:undefined} : {}),
            autoComplete: "email",
          })}
          {google && <p className="kp-note">
            This email comes from Google. <Link to="/register" replace state={{from:location.state?.from}}>Choose another account</Link>
          </p>}
          {field("phone", "Mobile number", google ? "phone" : "registerPhone", "tel", {
            placeholder: "03XXXXXXXXX",
            autoComplete: "tel-national",
          })}
          {google && allowGooglePassword && (
            <button className="kp-link" type="button" aria-expanded={addPassword}
              onClick={() => {choosePassword(!addPassword); set({...form,password:"",confirmPassword:""});}}>
              {addPassword ? "Use Google sign-in only" : "Add a Khao Piyo password (optional)"}
            </button>
          )}
          {needsPassword && <>
            {google && <p className="kp-note">Choose a separate password for email login. Never enter your Google password.</p>}
            {field("password", "Password", "registerPassword", "password", {autoComplete:"new-password"})}
            {field("confirmPassword", "Confirm password", "confirmPassword", "password", {autoComplete:"new-password"})}
          </>}
          {message && (
            <p role="alert" className="auth-error">
              {message}
            </p>
          )}
          <button type="submit" disabled={busy} className="auth-submit">
            {busy ? "Creating account…" : google ? "Complete Registration" : "Register"}
          </button>
        </form>
        {!google && <GoogleSignIn busy={busy} setBusy={setBusy} onError={notify} />}
        <p className="auth-bottom-text">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
