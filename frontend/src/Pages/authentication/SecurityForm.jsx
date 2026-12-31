import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Field from "./Field";
import { validPassword, passwordRule, phoneNumber, openCheck, mobileError } from "./checks";
import { apiRequest, TOKEN_KEY } from "../../services/apiClient";
import ActivityHistory from "./ActivityHistory";
import LogoutAll from "./LogoutAll";
import {syncClock} from "../../services/sessionClock";
import { resetPassword } from "../../services/authService";

export default function SecurityForm({ token }) {
  const [current, old] = useState(""),
    [password, secret] = useState(""),
    [repeat, confirm] = useState("");
  const [change, toggle] = useState(false),
    [phone, mobile] = useState("");
  const [message, notify] = useState(""),
    [done, success] = useState(false),
    [busy, wait] = useState(false),
    [tried, attempt] = useState(false);
  const navigate = useNavigate();
  const err = !token && !current,
    invalid = change ? !phoneNumber(phone) : !validPassword(password),
    mismatch = !change && (!repeat || password !== repeat);
  async function submit(e) {
    e.preventDefault();
    notify("");
    attempt(true);
    success(false);
    if (err || invalid || mismatch || busy) return;
    wait(true);
    try {
      if (token) {
        await resetPassword(token, password);
        navigate("/login", { replace: true, state: { reset: true } });
        return;
      }
      if (change) {
        const result = await apiRequest("/auth/verification/change", {
          method: "POST",
          body: JSON.stringify({ phone, password: current }),
        });
        openCheck(navigate, result);
        return;
      }
      const session = sessionStorage.getItem(TOKEN_KEY);
      const result = await apiRequest("/auth/change-password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword: current, newPassword: password }),
      });
      if (session === sessionStorage.getItem(TOKEN_KEY)) {
        sessionStorage.setItem(TOKEN_KEY, result.token);
        syncClock(result.session);
      }
      old("");
      secret("");
      confirm("");
      attempt(false);
      success(true);
      notify("Password updated.");
    } catch (error) {
      notify(error.message);
    } finally {
      wait(false);
    }
  }
  return (
    <>
    <form className="auth-form kp-security" noValidate onSubmit={submit}>
      {!token && (
        <>
          <h2>Account security</h2>
          <LogoutAll/>
          <p className="kp-note">Only sign in with Google? <Link to="/forgot-password">Set a Khao Piyo password by email</Link> before using these controls.</p>
          <button
            type="button"
            className="kp-link"
            onClick={() => {
              toggle(!change);
              old("");
              secret("");
              confirm("");
              mobile("");
              attempt(false);
              notify("");
            }}
          >
            {change ? "Change password instead" : "Change contact number"}
          </button>
          <Field
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            value={current}
            set={old}
            label="Current password"
            error={tried && err && "Enter your current password."}
          />
        </>
      )}
      {change ? (
        <Field
          id="newPhone"
          label="New mobile number"
          type="tel"
          value={phone}
          set={mobile}
          error={tried && invalid && mobileError}
        />
      ) : (
        <>
          <Field
            id="newPassword"
            label="New password"
            type="password"
            autoComplete="new-password"
            value={password}
            set={secret}
            error={tried && invalid && passwordRule}
          />
          <Field
            id="confirmPassword"
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            value={repeat}
            set={confirm}
            error={tried && mismatch && "Confirm the same password."}
          />
        </>
      )}
      {message && (
        <p role={done ? "status" : "alert"} className={done ? "kp-note" : "auth-error"}>
          {message}
        </p>
      )}
      <button type="submit" className="auth-submit" disabled={busy}>
        {busy
          ? "Please wait…"
          : change
            ? "Send confirmation code"
            : token
              ? "Reset password"
              : "Update password"}
      </button>
    </form>
    {!token && <ActivityHistory />}
    </>
  );
}
