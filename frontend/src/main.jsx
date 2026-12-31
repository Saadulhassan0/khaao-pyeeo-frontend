import "./inlineValidation";
import {prepareTab,clearPrivateState} from "./services/tabSession";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

import "./styles/base/global.css";

prepareTab().catch(clearPrivateState).then(()=>ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
));
