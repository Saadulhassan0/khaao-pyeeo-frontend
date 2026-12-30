import { openCheck } from "./checks";
import { useEffect, useRef } from "react";
import { useGoogleOAuth } from "@react-oauth/google";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { useAccountRedirect } from "./useAccountRedirect";
import "../../styles/components/google.css";

function GoogleButton({ busy, setBusy, onError }) {
  const { scriptLoadedSuccessfully, clientId } = useGoogleOAuth();
  const { googleLogin } = useAuth();
  const redirect = useAccountRedirect();
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const pending = useRef(false);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  function fail(message) {
    pending.current = false;
    if (!active.current) return;
    setBusy(false);
    onError(message);
  }

  async function complete(response) {
    if (!active.current) return;
    if (!response.access_token || response.error) return fail("Google sign-in was cancelled.");
    try {
      const result = await googleLogin({ accessToken: response.access_token });
      if (!active.current) return;
      if (result.pending) return openCheck(navigate, result, from);
      if (result.profileRequired) {
        navigate("/complete-profile", {
          replace: true,
          state: { from, profileToken: result.profileToken, googleProfile: result.googleProfile },
        });
      } else redirect(result.user);
    } catch (e) {
      fail(e.message || "Google sign-in failed.");
    } finally {
      pending.current = false;
      if (active.current) setBusy(false);
    }
  }

  function start() {
    if (busy || pending.current) return;
    const api = window.google?.accounts?.oauth2;
    if (!scriptLoadedSuccessfully || !api)
      return onError("Google sign-in hasn’t loaded. Check your connection and try again.");
    pending.current = true;
    onError("");
    setBusy(true);
    try {
      // Start directly from the touch/click event so mobile browsers allow the chooser.
      api.initTokenClient({
        client_id: clientId,
        scope: "openid email profile",
        include_granted_scopes: false,
        prompt: "select_account",
        callback: complete,
        error_callback: ({type}) => fail(type === "popup_closed" ? "" :
          "Google sign-in could not open. Allow pop-ups for this site and try again."),
      }).requestAccessToken();
    } catch {
      fail("Could not open Google sign-in. Please try again.");
    }
  }

  return (
    <button type="button" className="kp-google" aria-label="Sign in with Google"
      disabled={busy} onClick={start}>
      <svg width="30" height="30" viewBox="0 0 18 18" aria-hidden="true">
        <path fill="#4285F4" d="M17.64 9.205c0-.638-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.909c1.702-1.567 2.683-3.875 2.683-6.614z"/>
        <path fill="#34A853" d="M9 18c2.43 0 4.468-.806 5.957-2.181l-2.909-2.258c-.806.54-1.837.859-3.048.859-2.344 0-4.328-1.583-5.036-3.71H.957v2.332A9 9 0 0 0 9 18z"/>
        <path fill="#FBBC05" d="M3.964 10.71a5.41 5.41 0 0 1 0-3.42V4.958H.957a9 9 0 0 0 0 8.084l3.007-2.332z"/>
        <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.346l2.582-2.582C13.464.892 11.426 0 9 0A9 9 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
      </svg>
    </button>
  );
}
export default function GoogleSignIn(props) {
  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) return null;
  return <GoogleButton {...props} />;
}
