'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Bell, BellOff, Clock, Sun, Moon, Check } from 'lucide-react';

interface NotificationSettings {
  goldenHourEnabled: boolean;
  blueHourEnabled: boolean;
  sunriseEnabled: boolean;
  sunsetEnabled: boolean;
  remindBefore: number; // minutes before event
}

const DEFAULT_SETTINGS: NotificationSettings = {
  goldenHourEnabled: true,
  blueHourEnabled: true,
  sunriseEnabled: false,
  sunsetEnabled: false,
  remindBefore: 15
};

const STORAGE_KEY = 'suntrack_notifications';

function getInitialNotificationState() {
  if (typeof window === 'undefined') {
    return { supported: false, permission: 'default' as NotificationPermission };
  }
  return {
    supported: 'Notification' in window,
    permission: 'Notification' in window ? Notification.permission : 'default' as NotificationPermission
  };
}

export function useNotifications() {
  const initialState = getInitialNotificationState();
  const [settings, setSettings] = useState<NotificationSettings>(DEFAULT_SETTINGS);
  const [permission, setPermission] = useState<NotificationPermission>(initialState.permission);
  const [isSupported, setIsSupported] = useState(initialState.supported);

  useEffect(() => {
    if (!isSupported) return;
    
    // Load saved settings
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        queueMicrotask(() => {
          setSettings({ ...DEFAULT_SETTINGS, ...parsed });
        });
      }
    } catch {
      // ignore
    }
  }, [isSupported]);

  const saveSettings = (newSettings: NotificationSettings) => {
    setSettings(newSettings);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
    } catch {
      // ignore
    }
  };

  const requestPermission = async (): Promise<boolean> => {
    if (!isSupported) return false;
    
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result === 'granted';
    } catch {
      return false;
    }
  };

  const sendNotification = (title: string, body: string, icon?: string) => {
    if (permission !== 'granted' || !isSupported) return;

    try {
      new Notification(title, {
        body,
        icon: icon || '/logo.svg',
        badge: '/logo.svg',
        tag: 'suntrack-alert',
        requireInteraction: false
      });
    } catch {
      // ignore
    }
  };

  const updateSetting = (key: keyof NotificationSettings, value: boolean | number) => {
    saveSettings({ ...settings, [key]: value });
  };

  return {
    settings,
    permission,
    isSupported,
    requestPermission,
    sendNotification,
    updateSetting,
    saveSettings
  };
}

interface NotificationManagerProps {
  notificationHook: ReturnType<typeof useNotifications>;
}

export function NotificationManager({ notificationHook }: NotificationManagerProps) {
  const { settings, permission, isSupported, requestPermission, updateSetting } = notificationHook;
  const [requesting, setRequesting] = useState(false);

  const handleRequestPermission = async () => {
    setRequesting(true);
    await requestPermission();
    setRequesting(false);
  };

  if (!isSupported) {
    return (
      <Card className="bg-slate-900/50 border-slate-700">
        <CardContent className="pt-4">
          <div className="flex items-center gap-3 text-muted-foreground">
            <BellOff className="w-5 h-5" />
            <span>Уведомления не поддерживаются вашим браузером</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-slate-900/50 border-slate-700">
      <CardHeader className="py-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Bell className="w-4 h-4 text-amber-400" />
          Уведомления о съёмке
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        {/* Permission Request */}
        {permission !== 'granted' && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-amber-400">
                  {permission === 'default' 
                    ? 'Разрешите уведомления для напоминаний'
                    : 'Уведомления заблокированы'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Получайте напоминания о золотом часе
                </p>
              </div>
              {permission === 'default' && (
                <Button 
                  size="sm" 
                  onClick={handleRequestPermission}
                  disabled={requesting}
                >
                  {requesting ? 'Запрос...' : 'Разрешить'}
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Status */}
        {permission === 'granted' && (
          <div className="flex items-center gap-2 text-green-400">
            <Check className="w-4 h-4" />
            <span className="text-sm">Уведомления включены</span>
          </div>
        )}

        {/* Settings */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-400" />
              <Label htmlFor="golden-hour" className="text-sm cursor-pointer">
                Золотой час
              </Label>
            </div>
            <Switch
              id="golden-hour"
              checked={settings.goldenHourEnabled}
              onCheckedChange={(checked) => updateSetting('goldenHourEnabled', checked)}
              disabled={permission !== 'granted'}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Moon className="w-4 h-4 text-blue-400" />
              <Label htmlFor="blue-hour" className="text-sm cursor-pointer">
                Синий час
              </Label>
            </div>
            <Switch
              id="blue-hour"
              checked={settings.blueHourEnabled}
              onCheckedChange={(checked) => updateSetting('blueHourEnabled', checked)}
              disabled={permission !== 'granted'}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-400" />
              <Label htmlFor="sunrise" className="text-sm cursor-pointer">
                Восход
              </Label>
            </div>
            <Switch
              id="sunrise"
              checked={settings.sunriseEnabled}
              onCheckedChange={(checked) => updateSetting('sunriseEnabled', checked)}
              disabled={permission !== 'granted'}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-red-400" />
              <Label htmlFor="sunset" className="text-sm cursor-pointer">
                Закат
              </Label>
            </div>
            <Switch
              id="sunset"
              checked={settings.sunsetEnabled}
              onCheckedChange={(checked) => updateSetting('sunsetEnabled', checked)}
              disabled={permission !== 'granted'}
            />
          </div>
        </div>

        {/* Reminder timing */}
        <div className="pt-2 border-t border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Напомнить заранее</span>
            <Badge variant="outline">{settings.remindBefore} мин</Badge>
          </div>
          <div className="flex gap-2 mt-2">
            {[5, 10, 15, 30].map((min) => (
              <Button
                key={min}
                size="sm"
                variant={settings.remindBefore === min ? 'default' : 'outline'}
                onClick={() => updateSetting('remindBefore', min)}
                className="flex-1"
              >
                {min}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
