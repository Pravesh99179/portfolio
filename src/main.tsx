import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/geist";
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
