import React from "react";
import { createRoot } from "react-dom/client";
import "@ui-hub/tokens/tokens.css";
import "@ui-hub/tokens/themes.css";
import "@ui-hub/core/glass.css";
import "@ui-hub/ui/ui.css";
import "@ui-hub/patterns/patterns.css";
import "./docs.css";
import { ToastProvider } from "@ui-hub/ui";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </React.StrictMode>
);
