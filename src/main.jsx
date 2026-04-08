import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { initSystemTheme } from '@/hooks/useSystemTheme'

// Initialize theme before React renders
initSystemTheme();

function Root() {
  return <App />;
}

// Google Analytics 4 (GA4) - BICA
(function loadGA() {
  if (typeof window === "undefined") return;
  if (window.__gaLoaded) return;
  window.__gaLoaded = true;

  const id = "G-2FKVPD7634";

  const s1 = document.createElement("script");
  s1.async = true;
  s1.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(s1);

  const s2 = document.createElement("script");
  s2.text = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${id}', { send_page_view: true });
  `;
  document.head.appendChild(s2);
})();

window.trackEvent = function(name, params = {}) {
  if (typeof gtag === "function") {
    gtag("event", name, params);
  }
};

// When launched as a PWA (standalone/fullscreen), redirect to the app home
// if the user lands on the root path (not already in /app/*)
if (
  (window.navigator.standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches) &&
  !window.location.pathname.startsWith('/app')
) {
  window.location.replace('/app/home');
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <Root />
)