import { useState, useEffect } from 'react';
import { X, Share, Download } from 'lucide-react';

// Detect platform
function getPlatform() {
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  return 'other';
}

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

let deferredPrompt = null;

// Capture PWA install prompt early
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
});

export default function InstallBanner() {
  const [visible, setVisible] = useState(false);
  const [platform] = useState(() => getPlatform());
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    // Don't show if already installed
    if (isStandalone()) return;
    // Don't show on desktop
    if (platform === 'other') return;
    // Don't show if dismissed this session
    if (sessionStorage.getItem('bica_banner_dismissed')) return;

    // Show after 8 seconds
    const timer = setTimeout(() => setVisible(true), 8000);
    return () => clearTimeout(timer);
  }, [platform]);

  // Allow external trigger (e.g. on "Book Service" click)
  useEffect(() => {
    const handler = () => {
      if (!isStandalone() && platform !== 'other' && !sessionStorage.getItem('bica_banner_dismissed')) {
        setVisible(true);
      }
    };
    window.addEventListener('bica:showInstallBanner', handler);
    return () => window.removeEventListener('bica:showInstallBanner', handler);
  }, [platform]);

  function dismiss() {
    sessionStorage.setItem('bica_banner_dismissed', '1');
    setVisible(false);
    setShowIOSGuide(false);
  }

  async function handleInstall() {
    if (platform === 'ios') {
      setShowIOSGuide(true);
      return;
    }
    // Android
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (outcome === 'accepted') {
        dismiss();
      }
    } else {
      // Fallback: open Play Store
      window.open('https://play.google.com/store/search?q=bica', '_blank');
      dismiss();
    }
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[9999] animate-in slide-in-from-bottom-4 duration-300">
      <div className="bg-[#003A70] text-white shadow-2xl rounded-t-2xl p-4 mx-0">

        {showIOSGuide ? (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-bold text-base">Add to Home Screen</span>
              <button onClick={dismiss} className="p-1 rounded-full bg-white/20 active:bg-white/30">
                <X size={16} />
              </button>
            </div>
            <div className="flex items-start gap-3 bg-white/10 rounded-xl p-3">
              <Share size={22} className="text-[#FFD100] shrink-0 mt-0.5" />
              <p className="text-sm leading-relaxed text-white/90">
                Tap the <strong className="text-[#FFD100]">Share</strong> button in Safari's toolbar, then select <strong className="text-[#FFD100]">"Add to Home Screen"</strong> to install BICA.
              </p>
            </div>
            <button
              onClick={dismiss}
              className="mt-3 w-full py-2 rounded-xl border border-white/30 text-sm font-medium text-white/80 active:bg-white/10"
            >
              Continue on Web
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFD100] flex items-center justify-center shrink-0">
                <span className="text-[#003A70] font-extrabold text-sm">B</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm leading-tight">Install BICA App</p>
                <p className="text-white/70 text-xs mt-0.5 leading-tight">Faster booking &amp; better experience</p>
              </div>
              <button onClick={dismiss} className="p-1 rounded-full bg-white/20 active:bg-white/30 shrink-0">
                <X size={16} />
              </button>
            </div>
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleInstall}
                className="flex-1 py-2.5 rounded-xl bg-[#FFD100] text-[#003A70] font-bold text-sm flex items-center justify-center gap-1.5 active:opacity-80"
              >
                <Download size={15} />
                Install App
              </button>
              <button
                onClick={dismiss}
                className="flex-1 py-2.5 rounded-xl border border-white/30 text-sm font-medium text-white/80 active:bg-white/10"
              >
                Continue on Web
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}