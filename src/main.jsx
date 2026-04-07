import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { useSystemTheme } from '@/hooks/useSystemTheme'

function Root() {
  useSystemTheme();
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

ReactDOM.createRoot(document.getElementById('root')).render(
  <Root />
)