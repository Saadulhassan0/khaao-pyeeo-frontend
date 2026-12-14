
// Main application component.
// It connects browser routing with the shared authentication provider.

import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
  return (
    // Enables navigation without full page reloads.
    <BrowserRouter>
      {/* Makes authentication state available across the app. */}
      <AuthProvider>
        {/* Displays the page matching the current URL. */}
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
