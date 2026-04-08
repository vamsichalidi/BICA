/**
 * Domain routing utilities for separating website and app traffic
 * base44.app → App (preview/dev)
 * app.bica.co.in → App (production)
 * bica.co.in → Website (production)
 * localhost → App (dev default)
 */

export function detectDomain() {
  if (typeof window === 'undefined') return 'website';
  
  const hostname = window.location.hostname;
  
  // Base44 preview environment - always app
  if (hostname.includes('base44.app')) {
    return 'app';
  }
  
  // App subdomain: app.bica.co.in, app.localhost, etc.
  if (hostname.startsWith('app.')) {
    return 'app';
  }
  
  // localhost/127.0.0.1 (dev) - default to app
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'app';
  }
  
  // Root/website domain (bica.co.in)
  return 'website';
}

export function shouldRedirect(currentPathname, domain) {
  // Website domain: redirect /app paths back to root
  if (domain === 'website') {
    if (currentPathname.startsWith('/app')) {
      return '/';
    }
    return null;
  }
  
  // App domain: redirect non-/app paths to /app/home
  if (domain === 'app') {
    if (!currentPathname.startsWith('/app') && currentPathname !== '/') {
      return '/app/home';
    }
    // Also redirect bare "/" to "/app/home" on app domain
    if (currentPathname === '/') {
      return '/app/home';
    }
  }
  
  return null;
}

export function isAppDomain() {
  return detectDomain() === 'app';
}