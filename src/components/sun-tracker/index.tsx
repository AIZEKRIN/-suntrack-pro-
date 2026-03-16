'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useTheme } from 'next-themes';
import { 
  Sun, Moon, Camera, RefreshCw, Locate, Info,
  Zap, Settings, Download, ChevronLeft, ChevronRight,
  Sparkles, Clock, Bell, MapPin
} from 'lucide-react';
import { useGeolocation } from '@/hooks/use-geolocation';
import { useLocations } from '@/hooks/use-locations';
import { SunCompass } from './sun-compass';
import { PhotoHours } from './photo-hours';
import { WeatherWidget } from './weather-widget';
import { LocationsManager } from './locations-manager';
import { MoonTracker } from './moon-tracker';
import { PhotoCalculator } from './photo-calculator';
import { ExtendedWeather } from './extended-weather';
import { NotificationManager, useNotifications } from './notification-manager';
import { AuroraTracker } from './aurora-tracker';
import { StarsTracker } from './stars-tracker';
import { ShadowCalculator } from './shadow-calculator';
import { TidesTracker } from './tides-tracker';
import { EclipsesTracker } from './eclipses-tracker';
import { TimeLapseCalculator } from './timelapse-calculator';
import { FlashCalculator } from './flash-calculator';
import { usePWAInstall } from './pwa-install';
import { ThemeToggle } from '@/components/theme-toggle';

// Types
interface SunPosition { azimuth: number; elevation: number; isDay: boolean; }
interface WeatherData {
  current: { temperature_2m: number; relative_humidity_2m: number; weather_code: number; wind_speed_10m: number; wind_direction_10m: number; cloud_cover: number; visibility: number; uv_index: number; is_day: number; };
  daily: { time: string[]; sunrise: string[]; sunset: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; weather_code: number[]; uv_index_max: number[]; };
  hourly: { time: string[]; temperature_2m: number[]; weather_code: number[]; cloud_cover: number[]; uv_index: number[]; };
}
interface MoonData { phase: number; phaseName: string; illumination: number; age: number; distance: number; moonrise: string; moonset: string; nextNewMoon: string; nextFullMoon: string; zodiac: string; emoji: string; isGoodForNightPhotography: boolean; }
interface AirQualityData { dewPoint: number; dewPointDescription: string; lensRisk: 'low' | 'medium' | 'high'; lensRiskDescription: string; aqi: number; aqiCategory: string; aqiDescription: string; humidityComfort: string; visibilityImpact: string; recommendations: string[]; }
interface PhotoCalcResult { sunny16: { iso: number; aperture: string; shutter: string; description: string }; ndFilters: { stops: number; factor: number; name: string; baseExposure: string; ndExposure: string }[]; dof: { nearFocus: number; farFocus: number; totalDoF: number; hyperfocal: number } | null; recommendations: string[]; goldenHour: { aperture: string; shutter: string; iso: number; description: string }; night: { aperture: string; shutter: string; iso: number; description: string }; }
interface AuroraData { kpIndex: number; kpLevel: string; probability: number; visibility: { low: number; high: number }; forecast: { time: string; kp: number }[]; recommendation: string; isVisible: boolean; bestViewingTime: string; activity: 'low' | 'moderate' | 'high' | 'extreme'; }
interface StarsData { milkyWay: { isVisible: boolean; position: string; riseTime: string; setTime: string; bestTime: string; coreVisible: boolean }; visibility: { quality: string; qualityDescription: string; bortleScale: number; limitingMagnitude: number }; moonInterference: { level: string; description: string }; planets: { name: string; visible: boolean; riseTime: string; setTime: string; magnitude: number }[]; meteorShowers: { name: string; peak: string; rate: number; active: boolean }[]; recommendations: string[]; }
interface ShadowData { sunAltitude: number; sunAzimuth: number; shadowRatio: number; shadowDirection: number; shadowDirectionName: string; shadowLength: number; hourlyForecast: { time: string; altitude: number; azimuth: number; shadowRatio: number; shadowDirection: number }[]; goldenHourShadow: { morning: string; evening: string }; recommendations: string[]; }
interface TideData { current: { type: string; height: number }; nextTide: { type: string; time: string; height: number; timeUntil: string }; todayTides: { time: string; type: string; height: number }[]; tomorrowTides: { time: string; type: string; height: number }[]; recommendations: string[]; beachConditions: { sandExposed: boolean; goodForReflection: boolean; safeForWalking: boolean }; }
interface EclipseData { nextSolar: { date: string; type: string; visibility: string; magnitude: number; duration: string; visibleHere: boolean } | null; nextLunar: { date: string; type: string; visibility: string; duration: string; visibleHere: boolean } | null; upcomingEclipses: { date: string; type: string; kind: string; visibility: string }[]; recommendations: string[]; }
interface TimeLapseData { inputs: { clipDuration: number; frameRate: number; recordingDuration: number; interval: number }; results: { totalFrames: number; shootingTime: number; memoryNeeded: number; batteryUsage: number }; presets: { name: string; interval: number; description: string; useCase: string }[]; intervalGuide: { subject: string; minInterval: number; maxInterval: number; recommended: number }[]; tips: string[]; }

const TABS = ['sun', 'night', 'calc', 'flash', 'more'] as const;
type TabType = typeof TABS[number];

export function SunTrackerApp() {
  const [mounted, setMounted] = useState(false);
  const { theme } = useTheme();
  const { latitude, longitude, error: geoError, loading: geoLoading, requestLocation } = useGeolocation();
  const { locations, addLocation, removeLocation } = useLocations();
  const notificationHook = useNotifications();
  const pwaInstall = usePWAInstall();
  
  const [activeLocation, setActiveLocation] = useState<{ lat: number; lon: number; id?: string } | null>(null);
  const [sunPosition, setSunPosition] = useState<SunPosition | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [moonData, setMoonData] = useState<MoonData | null>(null);
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null);
  const [photoCalc, setPhotoCalc] = useState<PhotoCalcResult | null>(null);
  const [aurora, setAurora] = useState<AuroraData | null>(null);
  const [stars, setStars] = useState<StarsData | null>(null);
  const [shadowData, setShadowData] = useState<ShadowData | null>(null);
  const [tides, setTides] = useState<TideData | null>(null);
  const [eclipses, setEclipses] = useState<EclipseData | null>(null);
  const [timelapse, setTimelapse] = useState<TimeLapseData | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('sun');
  const [isOffline, setIsOffline] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  
  // Swipe handling
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    setMounted(true);
    setCurrentTime(new Date());
    
    // Online/offline detection
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    setIsOffline(!navigator.onLine);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  
  useEffect(() => {
    if (latitude && longitude && !activeLocation) {
      setActiveLocation({ lat: latitude, lon: longitude });
    }
  }, [latitude, longitude, activeLocation]);
  
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);
  
  const fetchData = useCallback(async () => {
    if (!activeLocation) return;
    setLoading(true);
    setError(null);
    setFromCache(false);
    
    try {
      const [sunRes, weatherRes, moonRes, auroraRes, starsRes, shadowRes, tidesRes, eclipsesRes] = await Promise.all([
        fetch(`/api/sun-position?lat=${activeLocation.lat}&lon=${activeLocation.lon}`),
        fetch(`/api/weather?lat=${activeLocation.lat}&lon=${activeLocation.lon}`),
        fetch(`/api/moon?lat=${activeLocation.lat}&lon=${activeLocation.lon}`),
        fetch(`/api/aurora?lat=${activeLocation.lat}`),
        fetch(`/api/stars?lat=${activeLocation.lat}&clouds=20&humidity=50&moonPhase=0.3`),
        fetch(`/api/shadows?lat=${activeLocation.lat}&lon=${activeLocation.lon}`),
        fetch(`/api/tides?lat=${activeLocation.lat}&lon=${activeLocation.lon}`),
        fetch(`/api/eclipses?lat=${activeLocation.lat}&lon=${activeLocation.lon}`)
      ]);
      
      const [sun, weather, moon, aurora, stars, shadow, tide, eclipse] = await Promise.all([
        sunRes.json(), weatherRes.json(), moonRes.json(), auroraRes.json(),
        starsRes.json(), shadowRes.json(), tidesRes.json(), eclipsesRes.json()
      ]);
      
      // Check if any response is from cache
      const anyFromCache = [sunRes, weatherRes, moonRes, auroraRes, starsRes, shadowRes, tidesRes, eclipsesRes]
        .some(res => res.headers.get('X-Offline-Cache') === 'true');
      setFromCache(anyFromCache);
      
      setSunPosition(sun);
      setWeather(weather);
      setMoonData(moon);
      setAurora(aurora);
      setStars(stars);
      setShadowData(shadow);
      setTides(tide);
      setEclipses(eclipse);
      
      if (weather?.current) {
        const airRes = await fetch(`/api/air-quality?temp=${weather.current.temperature_2m}&humidity=${weather.current.relative_humidity_2m}&visibility=${weather.current.visibility}&clouds=${weather.current.cloud_cover}`);
        setAirQuality(await airRes.json());
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Не удалось загрузить данные');
    } finally {
      setLoading(false);
    }
  }, [activeLocation]);
  
  useEffect(() => {
    if (activeLocation) fetchData();
  }, [activeLocation, fetchData]);
  
  useEffect(() => {
    const interval = setInterval(() => { if (activeLocation) fetchData(); }, 300000);
    return () => clearInterval(interval);
  }, [activeLocation, fetchData]);
  
  useEffect(() => {
    const interval = setInterval(async () => {
      if (activeLocation) {
        const res = await fetch(`/api/sun-position?lat=${activeLocation.lat}&lon=${activeLocation.lon}`);
        if (res.ok) setSunPosition(await res.json());
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [activeLocation]);
  
  // Swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  
  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };
  
  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;
    
    if (Math.abs(diff) < minSwipeDistance) return;
    
    const currentIndex = TABS.indexOf(activeTab);
    if (diff > 0 && currentIndex < TABS.length - 1) {
      setActiveTab(TABS[currentIndex + 1]);
    } else if (diff < 0 && currentIndex > 0) {
      setActiveTab(TABS[currentIndex - 1]);
    }
  };
  
  const handleSelectLocation = (lat: number, lon: number, id?: string) => setActiveLocation({ lat, lon, id });
  const handlePhotoCalc = async (params: { ev: number; iso: number; aperture: number; focalLength: number }) => {
    const res = await fetch(`/api/photo-calc?ev=${params.ev}&iso=${params.iso}&aperture=${params.aperture}&focalLength=${params.focalLength}`);
    if (res.ok) setPhotoCalc(await res.json());
  };
  const handleTimelapseCalc = async (params: { duration: number; fps: number; interval: number }) => {
    const res = await fetch(`/api/timelapse?duration=${params.duration}&fps=${params.fps}&interval=${params.interval}`);
    if (res.ok) setTimelapse(await res.json());
  };
  
  const formatCurrentTime = () => currentTime ? currentTime.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : '--:--';
  const formatDate = () => currentTime ? currentTime.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }) : '';

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-white">
        <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-lg border-b border-slate-700/50">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center"><Sun className="w-6 h-6 text-white" /></div>
              <div><h1 className="text-lg font-bold">SunTrack Pro</h1><p className="text-xs text-muted-foreground">Для фотографов</p></div>
            </div>
          </div>
        </header>
        <main className="container mx-auto px-4 py-4 max-w-lg"><Skeleton className="h-72 w-full rounded-2xl" /></main>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-white transition-colors duration-300"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <header className="sticky top-0 z-50 bg-slate-900/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-700/50 transition-colors">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30 animate-pulse">
                <Sun className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold bg-gradient-to-r from-amber-200 to-orange-400 bg-clip-text text-transparent">SunTrack Pro</h1>
                <p className="text-xs text-muted-foreground">Для фотографов</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Offline indicator */}
              {isOffline && (
                <Badge variant="outline" className="text-xs text-amber-400 border-amber-500/50">
                  Офлайн
                </Badge>
              )}
              {/* Cache indicator */}
              {fromCache && !isOffline && (
                <Badge variant="outline" className="text-xs text-blue-400 border-blue-500/50">
                  Из кэша
                </Badge>
              )}
              <div className="text-right hidden sm:block">
                <div className="text-sm font-medium">{formatCurrentTime()}</div>
                <div className="text-xs text-muted-foreground capitalize">{formatDate()}</div>
              </div>
              {/* Theme toggle */}
              <ThemeToggle />
              {/* PWA Install button */}
              {pwaInstall.canInstall && !pwaInstall.isInstalled && (
                <Button size="sm" variant="outline" onClick={pwaInstall.install} className="gap-1 text-amber-400 border-amber-500/30 hover:bg-amber-500/10">
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Установить</span>
                </Button>
              )}
              {/* Refresh button */}
              <Button size="icon" variant="ghost" onClick={fetchData} disabled={loading || !activeLocation}>
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-4 max-w-lg">
        {geoError && <Alert className="mb-4 bg-blue-500/10 border-blue-500/30 text-blue-400"><Info className="h-4 w-4" /><AlertDescription className="text-sm">{geoError}</AlertDescription></Alert>}
        {error && <Alert className="mb-4 bg-destructive/10 border-destructive/30 text-destructive"><Info className="h-4 w-4" /><AlertDescription className="text-sm">{error}</AlertDescription></Alert>}
        
        {geoLoading && !activeLocation && <div className="space-y-4"><Skeleton className="h-72 w-full rounded-2xl" /></div>}
        
        {!geoLoading && !activeLocation && !geoError && (
          <div className="text-center py-12 animate-fade-in">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center"><Locate className="w-10 h-10 text-muted-foreground" /></div>
            <h2 className="text-xl font-semibold mb-2">Определение местоположения</h2>
            <p className="text-muted-foreground mb-4 max-w-xs mx-auto">Разрешите доступ к геолокации для определения позиции солнца</p>
            <Button onClick={requestLocation}><MapPin className="w-4 h-4 mr-2" />Определить</Button>
          </div>
        )}
        
        {activeLocation && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-rose-400" />
                <span className="text-muted-foreground">{activeLocation.lat.toFixed(4)}, {activeLocation.lon.toFixed(4)}</span>
              </div>
              {activeLocation.id && locations.find(l => l.id === activeLocation.id) && (
                <Badge variant="secondary" className="text-xs">{locations.find(l => l.id === activeLocation.id)?.name}</Badge>
              )}
            </div>
            
            {loading && !sunPosition ? (
              <Skeleton className="h-72 w-full rounded-2xl" />
            ) : sunPosition && (
              <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 dark:from-slate-800/80 dark:to-slate-900/80 rounded-2xl p-4 border border-slate-700/50 shadow-xl transition-all duration-500 hover:shadow-2xl">
                <SunCompass azimuth={sunPosition.azimuth} elevation={sunPosition.elevation} isDay={sunPosition.isDay} />
              </div>
            )}
            
            {/* Swipe indicator */}
            <div className="flex justify-center gap-1 py-1">
              {TABS.map((tab, index) => (
                <div 
                  key={tab} 
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    tab === activeTab 
                      ? 'w-6 bg-amber-400' 
                      : 'w-2 bg-slate-600'
                  }`}
                />
              ))}
            </div>
            
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabType)} className="w-full">
              <TabsList className="grid w-full grid-cols-5 bg-slate-800/50 dark:bg-slate-800/50 h-auto py-1">
                <TabsTrigger value="sun" className="text-xs py-1.5 data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400 transition-all">
                  <Sun className="w-3 h-3 mr-1" />Солнце
                </TabsTrigger>
                <TabsTrigger value="night" className="text-xs py-1.5 data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-400 transition-all">
                  <Moon className="w-3 h-3 mr-1" />Ночь
                </TabsTrigger>
                <TabsTrigger value="calc" className="text-xs py-1.5 data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400 transition-all">
                  <Camera className="w-3 h-3 mr-1" />Камера
                </TabsTrigger>
                <TabsTrigger value="flash" className="text-xs py-1.5 data-[state=active]:bg-yellow-500/20 data-[state=active]:text-yellow-400 transition-all">
                  <Zap className="w-3 h-3 mr-1" />Вспышка
                </TabsTrigger>
                <TabsTrigger value="more" className="text-xs py-1.5 data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400 transition-all">
                  <Settings className="w-3 h-3 mr-1" />Ещё
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="sun" className="mt-4 space-y-4 animate-fade-in">
                {weather && currentTime && <PhotoHours sunrise={weather.daily.sunrise[0]} sunset={weather.daily.sunset[0]} currentTime={currentTime} />}
                {weather && <WeatherWidget current={weather.current} daily={weather.daily} hourly={weather.hourly} />}
                <ExtendedWeather data={airQuality} loading={loading} />
                {moonData && <MoonTracker moonData={moonData} />}
              </TabsContent>
              
              <TabsContent value="night" className="mt-4 space-y-4 animate-fade-in">
                <AuroraTracker data={aurora} latitude={activeLocation.lat} />
                {stars && <StarsTracker data={stars} />}
                {eclipses && <EclipsesTracker data={eclipses} />}
              </TabsContent>
              
              <TabsContent value="calc" className="mt-4 space-y-4 animate-fade-in">
                <PhotoCalculator onCalculate={handlePhotoCalc} result={photoCalc} />
                <TimeLapseCalculator data={timelapse} onCalculate={handleTimelapseCalc} />
                {shadowData && <ShadowCalculator data={shadowData} objectHeight={1.7} />}
              </TabsContent>
              
              <TabsContent value="flash" className="mt-4 space-y-4 animate-fade-in">
                <FlashCalculator />
              </TabsContent>
              
              <TabsContent value="more" className="mt-4 space-y-4 animate-fade-in">
                {tides && <TidesTracker data={tides} />}
                <NotificationManager notificationHook={notificationHook} />
                <LocationsManager 
                  locations={locations} 
                  currentLocation={latitude && longitude ? { latitude, longitude } : null} 
                  onAddLocation={addLocation} 
                  onRemoveLocation={removeLocation} 
                  onSelectLocation={handleSelectLocation} 
                  selectedLocationId={activeLocation?.id} 
                />
                
                {/* Settings Card */}
                <div className="bg-slate-900/50 dark:bg-slate-900/50 rounded-2xl p-4 border border-slate-700/50">
                  <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Настройки приложения
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Тёмная тема</span>
                      <ThemeToggle />
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>
      
      <footer className="mt-auto py-4 text-center text-xs text-muted-foreground">
        <p>SunTrack Pro v3.0 • Данные: Open-Meteo • {isOffline ? 'Офлайн режим' : 'Онлайн'}</p>
      </footer>
      
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
