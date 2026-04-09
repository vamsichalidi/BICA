/**
 * Domain routing utilities.
 * In the unified web+app hybrid model, "/" always loads the app UI.
 * No cross-domain redirects are applied — the app works on all domains.
 */

export function detectDomain() {
  if (typeof window === 'undefined') return 'app';
  const hostname = window.location.hostname;
  if (hostname.includes('base44.app')) return 'app';
  if (hostname.startsWith('app.')) return 'app';
  if (hostname === 'localhost' || hostname === '127.0.0.1') return 'app';
  // Root domain (bica.co.in) — still load app (hybrid mode)
  return 'app';
}

export function shouldRedirect() {
  // No redirects in hybrid mode — all routes render directly
  return null;
}

export function isAppDomain() {
  return true;
}