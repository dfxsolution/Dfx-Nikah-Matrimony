'use client';

import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(() => typeof window !== 'undefined' ? !navigator.onLine : false);

  useEffect(() => {
    function onOffline() {
      setIsOffline(true);
    }
    function onOnline() {
      setIsOffline(false);
    }

    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    // Initial check is handled in useState directly or safely
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          className="fixed left-0 right-0 top-0 z-50 flex items-center justify-center bg-destructive px-4 py-2 text-destructive-foreground shadow-md"
        >
          <WifiOff className="mr-2 h-4 w-4" />
          <span className="text-sm font-medium">
            You are currently offline. Some features may be unavailable.
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
