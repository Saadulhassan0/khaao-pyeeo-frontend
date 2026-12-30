import { Link, useParams } from "react-router-dom";
import SecurityForm from "./SecurityForm";
export default function ResetPasswordPage() {
  const { token } = useParams();
  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-logo">
          <h1>Reset password</h1>
          <p>Choose a new password for Khao Piyo.</p>
        </div>
        {token ? (
          <SecurityForm token={token} />
        ) : (
          <Link to="/forgot-password">Request a fresh link</Link>
        )}
        <p className="auth-bottom-text">
          <Link to="/login">Back to login</Link>
        </p>
      </section>
    </main>
  );
}
