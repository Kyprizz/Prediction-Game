import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Simple mobile optimization without breaking scroll
function initializeMobileOptimization() {
  // Set proper viewport height for mobile devices
  const setVH = () => {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
  };
  
  setVH();
  
  // Update on resize and orientation change
  window.addEventListener('resize', setVH);
  window.addEventListener('orientationchange', () => {
    setTimeout(setVH, 100);
  });
}

// Initialize mobile optimizations
initializeMobileOptimization();

createRoot(document.getElementById("root")!).render(<App />);
