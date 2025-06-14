import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// iOS Safari fullscreen optimization
function iosFullscreenFix() {
  // Force scroll to top to hide Safari UI
  window.scrollTo(0, 1);
  
  // Set viewport height to device height
  const vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);
  
  // Hide address bar on iOS
  setTimeout(() => {
    window.scrollTo(0, 0);
  }, 100);
}

// Apply iOS fixes
if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
  document.addEventListener('DOMContentLoaded', iosFullscreenFix);
  window.addEventListener('orientationchange', () => {
    setTimeout(iosFullscreenFix, 500);
  });
  window.addEventListener('resize', () => {
    setTimeout(iosFullscreenFix, 100);
  });
}

createRoot(document.getElementById("root")!).render(<App />);
