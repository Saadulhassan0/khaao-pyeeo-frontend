
// Application entry point.
// This file loads React, the main App component and global styles.

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Load shared CSS before rendering the application.
import "./styles/base/global.css";

// Find the root HTML element and render the React application.
ReactDOM.createRoot(document.getElementById("root")).render(
  // StrictMode helps identify potential problems during development.
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
