/**
 * Domain routing utilities for separating website and app traffic
 * Root domain (bica.co.in) → Website only
 * App subdomain (app.bica.co.in) → App only (/app/*)
 */

export function detectDomain() {
  if (typeof window === 'undefined') return 'website';
  
  const hostname = window.location.hostname;
  
  // App subdomain: app.bica.co.in, app.localhost, etc.
  if (hostname.startsWith('app.')) {
    return 'app';
  }
  
  // localhost/127.0.0.1 (dev/preview) - check for /app path
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    // Let path determine behavior: if /app path, treat as app domain
    const isAppPath = window.location.pathname.startsWith('/app');
    return isAppPath ? 'app' : 'website';
  }
  
  // Root/website domain
  return 'website';
}

export function shouldRedirect(currentPathname, domain) {
  // Website domain: no redirects, show website normally
  if (domain === 'website') {
    return null;
  }
  
  // App domain: only redirect if NOT on /app path
  if (domain === 'app') {
    if (!currentPathname.startsWith('/app')) {
      return '/app/home';
    }
  }
  
  return null;
}

export function isAppDomain() {
  return detectDomain() === 'app';
}