/**
 * Domain routing utilities for separating website and app traffic
 * Root domain (bica.co.in) → Website only
 * App subdomain (app.bica.co.in) → App only
 */

export function detectDomain() {
  const hostname = window.location.hostname;
  
  // Check if it's the app subdomain
  if (hostname.startsWith('app.')) {
    return 'app';
  }
  
  // Check if it's localhost (dev/preview) - default to app for testing
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'app'; // Default to app for local dev
  }
  
  // Otherwise, it's the root/website domain
  return 'website';
}

export function getRedirectTarget(currentPathname, domain) {
  const isAppPath = currentPathname.startsWith('/app');
  
  if (domain === 'app') {
    // App subdomain: all non-app paths redirect to /app/home
    if (!isAppPath && currentPathname !== '/') {
      return '/app/home';
    }
    if (currentPathname === '/') {
      return '/app/home';
    }
  } else {
    // Website domain: all /app paths redirect to /
    if (isAppPath) {
      return '/';
    }
  }
  
  return null; // No redirect needed
}

export function isAppDomain() {
  return detectDomain() === 'app';
}

export function isWebsiteDomain() {
  return detectDomain() === 'website';
}