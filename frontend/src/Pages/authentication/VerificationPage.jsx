import { useState, useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { apiRequest } from "../../services/apiClient";
import { useAuth } from "../../context/useAuth";
import { useAccountRedirect } from "./useAccountRedirect";
import Field from "./Field";
import { digits, phoneNumber, mobileError, validPassword, passwordRule } from "./checks";
function saved() {
  try {
    return JSON.parse(sessionStorage.getItem("kp-check"));
  } catch {
    return null;
  }
}
export default function VerificationPage() {
  const [flow, set] = useState(saved);
  const [now, tick] = useState(Date.now);
  const [code, enter] = useState(""),
    [message, notify] = useState(flow?.message);
  const [busy, wait] = useState(false),
    [tried, attempt] = useState(false);
  const [editing, edit] = useState(false);
  const [phone, mobile] = useState(""),
    [password, secret] = useState(""),
    [repeat, confirm] = useState("");
  const { acceptVerification } = useAuth(),
    redirect = useAccountRedirect();
  useEffect(() => {
    const id = setInterval(() => tick(Date.now()), 250);
    return () => clearInterval(id);
  }, []);
  if (!flow?.ticket || (["sms", "details"].includes(flow.step) && !flow.requiresSms)) return <Navigate to="/login" replace />;
  const seconds = Math.max(0, Math.ceil((flow.deadline - now) / 1000));
  const details = flow.step === "details",
    sms = flow.step === "sms",
    needs = details && flow.needsPassword;
  const useSaved = details && !!flow.savedMobile && !editing;
  const mismatch = needs && (!repeat || password !== repeat);
  async function send(action) {
    if (busy) return;
    notify("");
    attempt(action !== "resend");
    const body = { ticket: flow.ticket };
    if (action === "details") {
      if ((!useSaved && !phoneNumber(phone)) || (needs && !validPassword(password)) || mismatch) return;
      if (useSaved) body.useSaved = true;
      else body.phone = phone;
      if (needs) body.password = password;
    } else if (action === "confirm") {
      if (!seconds || code.length !== 6) return;
      body.code = code;
    }
    wait(true);
    try {
      const result = await apiRequest("/auth/verification/" + action, {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (result.pending) {
        const next = { ...result, deadline: Date.now() + result.remaining };
        sessionStorage.setItem("kp-check", JSON.stringify(next));
        set(next);
        tick(Date.now());
        notify(result.message);
        enter("");
        secret("");
        confirm("");
        attempt(false);
      } else {
        sessionStorage.removeItem("kp-check");
        redirect(acceptVerification(result));
      }
    } catch (e) {
      notify(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <main className="auth-page kp-check">
      <section className="auth-card">
        <div className="auth-logo">
          <img src="/images/khaao-pyeeo-logo.jpeg" alt="Khao Piyo" />
          <h1>
            {details
              ? "Secure your account"
              : sms
                ? "Verify your mobile"
                : flow.mode === "admin"
                  ? "Admin security check"
                  : flow.mode === "change" ? "Confirm contact change by email" : "Verify your email"}
          </h1>
          <p>
            {details
              ? useSaved
                ? "Your saved mobile is " + flow.savedMobile + "."
                : "Enter an 11-digit Pakistani mobile number starting with 03."
              : (sms ? "SMS" : "Email") + " · " + flow.destination}
          </p>
        </div>
        <form
          className="auth-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            send(details ? "details" : "confirm");
          }}
        >
          {details ? (
            <>
              {!useSaved && (
                <Field
                  id="check-phone"
                  label="Mobile number"
                  type="tel"
                  value={phone}
                  set={(value) => { mobile(value); notify(""); }}
                  error={tried && !phoneNumber(phone) && mobileError}
                />
              )}
              {flow.savedMobile && (
                <button type="button" className="kp-link" disabled={busy}
                  onClick={() => { edit(!editing); notify(""); attempt(false); }}>
                  {useSaved ? "Use a different number" : "Use saved number"}
                </button>
              )}
              {needs && (
                <>
                  <Field
                    id="check-password"
                    label="New Khao Piyo password"
                    type="password"
                    value={password}
                    set={secret}
                    error={tried && !validPassword(password) && passwordRule}
                  />
                  <Field
                    id="check-repeat"
                    label="Confirm password"
                    type="password"
                    value={repeat}
                    set={confirm}
                    error={tried && mismatch && "Confirm the same password."}
                  />
                </>
              )}
            </>
          ) : (
            <>
              <Field
                id="verification-code"
                label="Six-digit code"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                set={(v) => {
                  enter(digits(v, 6));
                  if (flow.sent) notify("");
                }}
                error={tried && code.length !== 6 && "Enter all six digits."}
              />
              <p className="kp-note">
                {seconds
                  ? (flow.sent ? "Code expires in " : "Try again in ") + seconds + "s"
                  : flow.sent
                    ? "This code has expired. Request a new one."
                    : "Request a new code when ready."}
              </p>
            </>
          )}
          {message && (
            <p className="auth-error" role="alert">
              {message}
            </p>
          )}
          <button
            className="auth-submit"
            type="submit"
            disabled={busy || (!details && (!seconds || !flow.sent))}
          >
            {busy ? "Please wait…" : details ? (flow.requiresSms ? "Send SMS code" : "Save and continue") : "Verify code"}
          </button>
          {!details && (
            <button
              className="kp-link"
              disabled={busy || seconds > 0}
              type="button"
              onClick={() => send("resend")}
            >
              Resend code
            </button>
          )}
        </form>
        <p className="auth-bottom-text">
          <Link
            to={flow.mode === "new" ? "/register" : flow.mode === "change" ? "/" : "/login"}
            onClick={() => sessionStorage.removeItem("kp-check")}
          >
            Start again
          </Link>
        </p>
      </section>
    </main>
  );
}
