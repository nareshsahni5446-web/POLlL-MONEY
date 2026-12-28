import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? 'px-3.5 py-2 text-xs min-h-[40px]' : 'w-full px-5 py-3 text-sm min-h-[44px]'
        }`}
      >
        <Download className="w-4 h-4" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#1E1633] text-purple-800 dark:text-purple-200 font-semibold hover:bg-purple-50 dark:hover:bg-purple-900/30 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            compact ? 'px-3.5 py-2 text-xs min-h-[40px]' : 'w-full px-5 py-3 text-sm min-h-[44px]'
          }`}
        >
          <Download className="w-4 h-4" />
          Add to Home Screen
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1A132C] p-6 border border-purple-100 dark:border-purple-900/60">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-lg font-bold text-[#1A142B] dark:text-white">
                  Install on iPhone or iPad
                </h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="w-10 h-10 flex items-center justify-center rounded-xl text-[#5C5374] hover:bg-purple-50 dark:hover:bg-purple-900/40 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-[#4A4163] dark:text-purple-200/85 list-decimal list-inside">
                <li>Tap the <strong>Share</strong> icon in Safari.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> to launch POLL MONEY like a native app.</li>
              </ol>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
