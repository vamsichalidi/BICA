/**
 * Detects if the app is running in standalone mode (installed PWA/app)
 * vs being opened in a regular browser
 */
export function isStandaloneMode() {
  // Check if in Base44 preview/editor environment (don't redirect)
  if (window.location.hostname === 'localhost' || 
      window.location.hostname.includes('base44') ||
      window.location.pathname.includes('/preview') ||
      window.location.pathname.includes('/editor')) {
    return true; // Allow preview to load
  }

  // iOS standalone check
  if (window.navigator.standalone === true) {
    return true;
  }

  // Modern browsers - check display-mode
  if (window.matchMedia('(display-mode: standalone)').matches) {
    return true;
  }

  // Fullscreen mode (some Android apps)
  if (window.matchMedia('(display-mode: fullscreen)').matches) {
    return true;
  }

  // PWA window type check (some browsers)
  if (window.matchMedia('(display-mode: window-controls-overlay)').matches) {
    return true;
  }

  return false;
}

/**
 * Handles redirect logic for non-standalone browsers
 * @param {string} websiteUrl - The website URL to redirect to
 */
export function handleNonStandaloneRedirect(websiteUrl = 'https://your-website.com') {
  if (!isStandaloneMode()) {
    // Give a brief moment to ensure proper redirect
    window.location.href = websiteUrl;
  }
}