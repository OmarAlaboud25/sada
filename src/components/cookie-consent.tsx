'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie } from 'lucide-react';
import { useT } from '@/lib/i18n';

const CONSENT_KEY = 'sada-cookie-consent';

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const { t } = useT();

  useEffect(() => {
    const consent = localStorage.getItem(CONSENT_KEY);
    if (!consent) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem(CONSENT_KEY, 'accepted');
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem(CONSENT_KEY, 'declined');
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed bottom-0 left-0 right-0 z-[45] flex justify-center px-4 pb-6"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        >
          <div className="cookie-banner flex w-full max-w-2xl flex-col items-center gap-4 rounded-2xl px-6 py-5 sm:flex-row sm:items-center sm:gap-6">
            {/* Icon + Text */}
            <div className="flex items-center gap-3 text-center sm:text-start">
              <Cookie
                className="h-6 w-6 shrink-0"
                style={{ color: 'var(--brand-500)' }}
              />
              <p className="text-sm leading-relaxed">
                {t('cookie.description')}
              </p>
            </div>

            {/* Buttons */}
            <div className="flex shrink-0 items-center gap-3">
              <button
                onClick={handleDecline}
                className="cookie-decline rounded-xl px-5 py-2.5 text-sm font-medium"
              >
                {t('cookie.decline')}
              </button>
              <button
                onClick={handleAccept}
                className="btn-premium rounded-xl px-5 py-2.5 text-sm font-medium"
                style={{
                  background: 'linear-gradient(135deg, var(--brand-700), var(--brand-500), var(--brand-300))',
                  color: 'oklch(0.1 0 0)',
                }}
              >
                {t('cookie.accept')}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}