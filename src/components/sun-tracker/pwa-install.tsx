'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Download, X, Smartphone } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

// Helper to check if running as PWA
function checkIsInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(display-mode: standalone)').matches;
}

// Helper to check iOS
function checkIsIOS(): boolean {
  if (typeof window === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

export function PWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(() => checkIsInstalled());
  const [isIOS, setIsIOS] = useState(() => checkIsIOS());

  useEffect(() => {
    // Re-check on mount
    const currentlyInstalled = checkIsInstalled();
    if (currentlyInstalled && !isInstalled) {
      queueMicrotask(() => setIsInstalled(true));
    }

    // Check for iOS
    const isIOSDevice = checkIsIOS();
    if (isIOSDevice && !isIOS) {
      queueMicrotask(() => setIsIOS(true));
    }

    // Check if user dismissed the prompt before
    const dismissed = localStorage.getItem('pwa-install-dismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed);
      // Show again after 7 days
      if (Date.now() - dismissedTime < 7 * 24 * 60 * 60 * 1000) {
        return;
      }
    }

    // Listen for the beforeinstallprompt event
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      
      // Show prompt after a delay (let user explore first)
      setTimeout(() => {
        setShowPrompt(true);
      }, 5000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // Check if app was installed
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, [isInstalled, isIOS]);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      
      setDeferredPrompt(null);
      setShowPrompt(false);
    } catch (error) {
      console.error('Install prompt error:', error);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  // Don't show if already installed
  if (isInstalled) return null;

  // iOS instructions
  if (isIOS && !isInstalled) {
    return (
      <>
        {showPrompt && (
          <Card className="fixed bottom-20 left-4 right-4 z-50 bg-gradient-to-r from-amber-900/90 to-orange-900/90 backdrop-blur-lg border-amber-500/30 shadow-xl">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-amber-500/20 rounded-lg shrink-0">
                  <Smartphone className="w-5 h-5 text-amber-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm">Установить приложение</p>
                  <p className="text-amber-200/80 text-xs mt-1">
                    Нажмите <span className="inline-block px-1 bg-amber-500/30 rounded">⎙</span> «Поделиться» → 
                    «На экран Домой» <span className="inline-block px-1 bg-amber-500/30 rounded">➕</span>
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-amber-300 hover:text-white shrink-0"
                  onClick={handleDismiss}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </>
    );
  }

  // Android/Desktop install prompt
  if (!deferredPrompt) return null;

  return (
    <>
      {showPrompt && (
        <Card className="fixed bottom-20 left-4 right-4 z-50 bg-gradient-to-r from-amber-900/90 to-orange-900/90 backdrop-blur-lg border-amber-500/30 shadow-xl animate-in slide-in-from-bottom-4 duration-300">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/20 rounded-lg shrink-0">
                <Download className="w-5 h-5 text-amber-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium text-sm">Установить SunTrack Pro</p>
                <p className="text-amber-200/80 text-xs">Добавьте на главный экран для быстрого доступа</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-amber-300 hover:text-white"
                  onClick={handleDismiss}
                >
                  Позже
                </Button>
                <Button
                  size="sm"
                  className="bg-amber-500 hover:bg-amber-600 text-black font-medium"
                  onClick={handleInstall}
                >
                  Установить
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}

// Hook for checking PWA install status
export function usePWAInstall() {
  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(() => checkIsInstalled());
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    // Re-check on mount
    const currentlyInstalled = checkIsInstalled();
    if (currentlyInstalled && !isInstalled) {
      queueMicrotask(() => setIsInstalled(true));
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setCanInstall(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setCanInstall(false);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, [isInstalled]);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;

    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      return outcome === 'accepted';
    } catch {
      return false;
    }
  }, [deferredPrompt]);

  return { canInstall, isInstalled, install };
}
