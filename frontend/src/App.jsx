import Shell from "./Shell";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";

import { AuthProvider } from "./context/AuthContext";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const application = (
    <BrowserRouter>
      <AuthProvider>
        <Shell />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );

  return clientId ? (
    <GoogleOAuthProvider clientId={clientId}>{application}</GoogleOAuthProvider>
  ) : (
    application
  );
}
