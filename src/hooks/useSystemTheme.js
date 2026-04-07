import { useEffect } from 'react';

/**
 * Detects the OS-level color scheme preference and syncs it
 * to the <html> element's `class` list (`dark` / no `dark`).
 * Also listens for live changes (e.g. the user switches between
 * light/dark mode on their device while the app is open).
 */
export function useSystemTheme() {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = (dark) => {
      document.documentElement.classList.toggle('dark', dark);
    };

    // Apply immediately on mount
    apply(mq.matches);

    // Keep in sync when the OS setting changes
    const handler = (e) => apply(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
}