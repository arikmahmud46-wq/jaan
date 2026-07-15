import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { registerSW } from 'virtual:pwa-register';

// Register service worker for PWA after load to avoid blocking initial mobile rendering
if (typeof window !== "undefined") {
  window.addEventListener("load", () => {
    registerSW();
  });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
