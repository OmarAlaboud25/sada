'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (sessionStorage.getItem('sada-splash-seen') === '1') {
      const frame = requestAnimationFrame(() => {
        setIsVisible(false)
        onComplete()
      })
      return () => cancelAnimationFrame(frame)
    }

    const timer = setTimeout(() => {
      sessionStorage.setItem('sada-splash-seen', '1')
      setIsVisible(false)
    }, 1300)

    return () => clearTimeout(timer)
  }, [isVisible, onComplete])

  const handleExitComplete = () => {
    onComplete();
  };

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        >
          {/* Diamond Shape */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
            animate={{ opacity: 1, scale: 1, rotate: 45 }}
            transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="loading-diamond w-20 h-20 border-2 rounded-sm" />
            {/* Inner diamond glow */}
            <div className="loading-diamond-inner absolute inset-2 border rounded-sm" />
          </motion.div>

          {/* SADA Text */}
          <motion.h1
            className="mt-8 text-3xl font-light tracking-[0.5em] uppercase"
            style={{
              color: 'var(--brand-500)',
              fontFamily: 'var(--font-heading)',
            }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
          >
            SADA
          </motion.h1>

          {/* Loading Bar */}
          <motion.div
            className="loading-bar-track mt-12 h-[2px] overflow-hidden rounded-full"
            style={{ width: '120px' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.6 }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{
                background: 'linear-gradient(90deg, var(--brand-700), var(--brand-500), var(--brand-300), var(--brand-500))',
              }}
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.2, delay: 0.6, ease: 'easeInOut' }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}