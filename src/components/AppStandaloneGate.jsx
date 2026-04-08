import { useEffect, useState } from 'react';
import { isStandaloneMode } from '@/lib/appStandaloneDetection';

/**
 * Gate component that redirects non-standalone users to the website
 * Shows a loading screen briefly while checking
 */
export default function AppStandaloneGate({ children, websiteUrl = 'https://your-website.com' }) {
  const [isCheckingMode, setIsCheckingMode] = useState(true);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    // Brief delay to ensure checks run properly
    const timer = setTimeout(() => {
      const standalone = isStandaloneMode();
      
      if (!standalone) {
        // Redirect to website if not in standalone mode
        window.location.href = websiteUrl;
      } else {
        // Allow app to render
        setShouldRender(true);
        setIsCheckingMode(false);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [websiteUrl]);

  // Show loading screen while checking
  if (isCheckingMode || !shouldRender) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white z-[9999]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  return children;
}