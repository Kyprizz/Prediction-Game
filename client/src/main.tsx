import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// iOS Safari fullscreen optimization
function iosFullscreenFix() {
  // Check if running as standalone app (from home screen)
  const isStandalone = (window.navigator as any).standalone || window.matchMedia('(display-mode: standalone)').matches;
  
  if (isStandalone) {
    // Already in standalone mode, no Safari UI to hide
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
    return;
  }
  
  // Force Safari UI to hide in browser mode
  window.scrollTo(0, 1);
  
  // Set proper viewport height
  const vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);
  
  // Multiple attempts to hide Safari UI
  setTimeout(() => window.scrollTo(0, 0), 100);
  setTimeout(() => window.scrollTo(0, 1), 200);
  setTimeout(() => window.scrollTo(0, 0), 300);
  
  // Force minimal UI mode
  if (document.body) {
    document.body.style.height = window.innerHeight + 'px';
    document.body.style.overflow = 'hidden';
  }
}

// Enhanced iOS detection and fixes
function initializeIOSFullscreen() {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isStandalone = (window.navigator as any).standalone;
  
  if (isIOS) {
    // Add CSS class for iOS-specific styling
    document.documentElement.classList.add('ios-device');
    
    if (isStandalone) {
      document.documentElement.classList.add('ios-standalone');
    }
    
    iosFullscreenFix();
    
    // Listen for various events that might affect the UI
    window.addEventListener('orientationchange', () => {
      setTimeout(iosFullscreenFix, 500);
    });
    
    window.addEventListener('resize', () => {
      setTimeout(iosFullscreenFix, 100);
    });
    
    window.addEventListener('scroll', () => {
      if (window.scrollY > 0) {
        window.scrollTo(0, 0);
      }
    });
    
    // Prevent default scroll behavior
    document.addEventListener('touchmove', (e) => {
      if (e.touches.length > 1) return;
      e.preventDefault();
    }, { passive: false });
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeIOSFullscreen);
} else {
  initializeIOSFullscreen();
}

createRoot(document.getElementById("root")!).render(<App />);
