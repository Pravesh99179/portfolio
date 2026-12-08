import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/geist";
// Design system first so tokens and utilities exist before site styles reference them.
import "./design-system";
import "./styles.css";
import App from "./App";

if (import.meta.env.DEV) {
  import("@locator/runtime").then(({ default: setupLocatorUI }) => setupLocatorUI());
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
