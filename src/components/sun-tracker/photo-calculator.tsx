'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Camera, Sun, Moon, Aperture, Info, Video, History, 
  Star, Trash2, Loader2, Sparkles, Clock, Film
} from 'lucide-react';

interface PhotoCalculatorProps {
  onCalculate: (params: { ev: number; iso: number; aperture: number; focalLength: number }) => void;
  result: {
    sunny16: { iso: number; aperture: string; shutter: string; description: string };
    ndFilters: { stops: number; factor: number; name: string; baseExposure: string; ndExposure: string }[];
    dof: { nearFocus: number; farFocus: number; totalDoF: number; hyperfocal: number } | null;
    recommendations: string[];
    goldenHour: { aperture: string; shutter: string; iso: number; description: string };
    night: { aperture: string; shutter: string; iso: number; description: string };
  } | null;
}

interface HistoryItem {
  id: string;
  timestamp: Date;
  params: { ev: number; iso: number; aperture: number; focalLength: number };
  result: PhotoCalculatorProps['result'];
  isFavorite: boolean;
}

const lightLevels = [
  { ev: 16, label: '☀️ Яркое солнце', desc: 'Пляж, снег, яркие отражающие поверхности' },
  { ev: 15, label: '☀️ Солнечный день', desc: 'Ясное небо, открытая местность' },
  { ev: 14, label: '⛅ Переменная облачность', desc: 'Лёгкие облака, мягкий свет' },
  { ev: 13, label: '☁️ Облачно', desc: 'Сплошная облачность, рассеянный свет' },
  { ev: 12, label: '🌥️ Пасмурно', desc: 'Тяжёлые облака, тусклый свет' },
  { ev: 10, label: '🌆 Сумерки', desc: 'Рассвет или закат, золотой час' },
  { ev: 8, label: '🏙️ Вечер', desc: 'После заката, синий час' },
  { ev: 6, label: '🌙 Поздний вечер', desc: 'Сумерки, последние лучи' },
  { ev: 4, label: '🌃 Ночь', desc: 'Городские огни, фонари' },
  { ev: 0, label: '🌑 Тёмная ночь', desc: 'Звёздное небо, без луны' },
];

const isoValues = [100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600];
const apertureValues = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22, 32];
const focalLengths = [14, 16, 24, 35, 50, 70, 85, 105, 135, 200, 300, 400, 600];
const videoFrameRates = [24, 25, 30, 50, 60, 120, 240];

export function PhotoCalculator({ onCalculate, result }: PhotoCalculatorProps) {
  // Settings
  const [ev, setEv] = useState(15);
  const [iso, setIso] = useState(100);
  const [aperture, setAperture] = useState(16);
  const [focalLength, setFocalLength] = useState(50);
  const [showND, setShowND] = useState(false);
  const [autoCalculate, setAutoCalculate] = useState(true);
  const [videoMode, setVideoMode] = useState(false);
  const [frameRate, setFrameRate] = useState(24);
  
  // History
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  
  // Loading state
  const [isCalculating, setIsCalculating] = useState(false);

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('photoCalcHistory');
      if (saved) {
        const parsed = JSON.parse(saved);
        setHistory(parsed.map((item: HistoryItem) => ({
          ...item,
          timestamp: new Date(item.timestamp)
        })));
      }
    } catch (e) {
      console.error('Failed to load history:', e);
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('photoCalcHistory', JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save history:', e);
    }
  }, [history]);

  // Auto-calculate when parameters change
  const calculate = useCallback(() => {
    if (!autoCalculate) return;
    
    setIsCalculating(true);
    onCalculate({ ev, iso, aperture, focalLength });
    
    // Add to history after a short delay
    setTimeout(() => {
      if (result) {
        setHistory(prev => {
          const newItem: HistoryItem = {
            id: Date.now().toString(),
            timestamp: new Date(),
            params: { ev, iso, aperture, focalLength },
            result,
            isFavorite: false
          };
          // Keep only last 20 items
          const updated = [newItem, ...prev.filter(h => !h.isFavorite)].slice(0, 20);
          // Restore favorites
          const favorites = prev.filter(h => h.isFavorite);
          return [...favorites, ...updated.filter(h => !favorites.some(f => f.id === h.id))];
        });
      }
      setIsCalculating(false);
    }, 300);
  }, [ev, iso, aperture, focalLength, autoCalculate, onCalculate, result]);

  useEffect(() => {
    if (autoCalculate) {
      const timer = setTimeout(calculate, 300);
      return () => clearTimeout(timer);
    }
  }, [ev, iso, aperture, focalLength, autoCalculate, calculate]);

  const handleManualCalculate = () => {
    setIsCalculating(true);
    onCalculate({ ev, iso, aperture, focalLength });
    setTimeout(() => setIsCalculating(false), 300);
  };

  const toggleFavorite = (id: string) => {
    setHistory(prev => prev.map(item => 
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    ));
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const loadFromHistory = (item: HistoryItem) => {
    setEv(item.params.ev);
    setIso(item.params.iso);
    setAperture(item.params.aperture);
    setFocalLength(item.params.focalLength);
    setShowHistory(false);
  };

  const clearHistory = () => {
    setHistory(prev => prev.filter(h => h.isFavorite));
  };

  const currentLight = lightLevels.find(l => l.ev === ev) || lightLevels[5];

  // Video shutter speed calculation (180° shutter angle)
  const videoShutterSpeed = videoMode ? `1/${frameRate * 2}` : null;

  return (
    <div className="space-y-4">
      {/* Mode Toggle */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardContent className="pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  checked={videoMode}
                  onCheckedChange={setVideoMode}
                  id="video-mode"
                />
                <Label htmlFor="video-mode" className="text-sm flex items-center gap-1">
                  <Video className="w-4 h-4" />
                  Видео
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={autoCalculate}
                  onCheckedChange={setAutoCalculate}
                  id="auto-calc"
                />
                <Label htmlFor="auto-calc" className="text-sm">
                  Авто
                </Label>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHistory(!showHistory)}
              className="text-xs"
            >
              <History className="w-4 h-4 mr-1" />
              История
            </Button>
          </div>
          
          {videoMode && (
            <div className="mt-3 pt-3 border-t border-slate-700">
              <Label className="text-xs text-muted-foreground">Кадровая частота</Label>
              <div className="flex gap-1 mt-1 flex-wrap">
                {videoFrameRates.map(fps => (
                  <Button
                    key={fps}
                    variant={frameRate === fps ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFrameRate(fps)}
                    className="h-7 text-xs"
                  >
                    {fps}fps
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                <Film className="w-3 h-3 inline mr-1" />
                Правило 180°: выдержка {videoShutterSpeed} для кинематографичного размытия
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* History Panel */}
      {showHistory && (
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader className="py-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <History className="w-4 h-4 text-purple-400" />
                История расчётов
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={clearHistory} className="text-xs text-red-400">
                <Trash2 className="w-3 h-3 mr-1" />
                Очистить
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="max-h-48 overflow-y-auto space-y-2">
              {history.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  История пуста
                </p>
              ) : (
                history.map(item => (
                  <div 
                    key={item.id}
                    className="flex items-center justify-between bg-background/30 rounded-lg p-2 hover:bg-background/50 cursor-pointer"
                    onClick={() => loadFromHistory(item)}
                  >
                    <div className="flex-1">
                      <div className="text-xs font-medium">
                        EV{item.params.ev} • ISO {item.params.iso} • f/{item.params.aperture} • {item.params.focalLength}мм
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {new Date(item.timestamp).toLocaleString('ru-RU')}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => { e.stopPropagation(); toggleFavorite(item.id); }}
                        className="h-6 w-6 p-0"
                      >
                        <Star className={`w-3 h-3 ${item.isFavorite ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => { e.stopPropagation(); deleteHistoryItem(item.id); }}
                        className="h-6 w-6 p-0 text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Light Level Selector */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Sun className="w-4 h-4 text-amber-400" />
            Уровень освещённости
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xl">{currentLight.label}</span>
              <Badge variant="outline" className="text-base">EV {ev}</Badge>
            </div>
            <Slider
              value={[ev]}
              onValueChange={([v]) => setEv(v)}
              min={0}
              max={16}
              step={1}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">{currentLight.desc}</p>
            
            {/* Quick presets */}
            <div className="flex gap-1 flex-wrap">
              {[15, 12, 10, 6, 0].map(evPreset => {
                const light = lightLevels.find(l => l.ev === evPreset);
                return (
                  <Button
                    key={evPreset}
                    variant={ev === evPreset ? "default" : "outline"}
                    size="sm"
                    onClick={() => setEv(evPreset)}
                    className="h-7 text-xs"
                  >
                    {light?.label.split(' ')[0]} {evPreset}
                  </Button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Camera Settings */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Camera className="w-4 h-4 text-blue-400" />
            Настройки камеры
            {isCalculating && <Loader2 className="w-4 h-4 animate-spin text-amber-400" />}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">ISO</label>
              <Select value={iso.toString()} onValueChange={(v) => setIso(parseInt(v))}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {isoValues.map(v => (
                    <SelectItem key={v} value={v.toString()}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Диафрагма</label>
              <Select value={aperture.toString()} onValueChange={(v) => setAperture(parseFloat(v))}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {apertureValues.map(v => (
                    <SelectItem key={v} value={v.toString()}>f/{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Фокус (мм)</label>
              <Select value={focalLength.toString()} onValueChange={(v) => setFocalLength(parseInt(v))}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {focalLengths.map(v => (
                    <SelectItem key={v} value={v.toString()}>{v}мм</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {!autoCalculate && (
            <Button onClick={handleManualCalculate} className="w-full" disabled={isCalculating}>
              {isCalculating ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 mr-2" />
              )}
              Рассчитать
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <div className="space-y-3">
          {/* Video Mode Info */}
          {videoMode && videoShutterSpeed && (
            <Card className="bg-purple-950/30 border-purple-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-2">
                  <Video className="w-4 h-4 text-purple-400" />
                  <span className="font-medium">Видео настройки</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-xs text-muted-foreground">Кадр/сек</div>
                    <div className="font-bold">{frameRate}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Выдержка</div>
                    <div className="font-bold text-purple-400">{videoShutterSpeed}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Угол затвора</div>
                    <div className="font-bold">180°</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Sunny 16 */}
          <Card className="bg-amber-950/30 border-amber-500/20">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 mb-2">
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="font-medium">Правило Sunny 16</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center mb-2">
                <div>
                  <div className="text-xs text-muted-foreground">ISO</div>
                  <div className="font-bold text-lg">{result.sunny16.iso}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Диафрагма</div>
                  <div className="font-bold text-lg">{result.sunny16.aperture}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Выдержка</div>
                  <div className="font-bold text-lg text-amber-400">{result.sunny16.shutter}</div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">{result.sunny16.description}</p>
            </CardContent>
          </Card>

          {/* ND Filters */}
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader className="py-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">ND Фильтры</CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowND(!showND)}
                  className="text-xs"
                >
                  {showND ? 'Скрыть' : 'Показать'}
                </Button>
              </div>
            </CardHeader>
            {showND && (
              <CardContent className="pt-0 space-y-2">
                {result.ndFilters.map((nd) => (
                  <div key={nd.name} className="flex items-center justify-between bg-background/30 rounded-lg p-2">
                    <div>
                      <div className="font-medium">{nd.name}</div>
                      <div className="text-xs text-muted-foreground">{nd.stops} стопов (×{nd.factor})</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">База: {nd.baseExposure}</div>
                      <div className="font-medium text-amber-400">С ND: {nd.ndExposure}</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            )}
          </Card>

          {/* Depth of Field */}
          {result.dof && (
            <Card className="bg-emerald-950/30 border-emerald-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-3">
                  <Aperture className="w-4 h-4 text-emerald-400" />
                  <span className="font-medium">Глубина резкости (ГРИП)</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-background/30 rounded p-2 text-center">
                    <div className="text-xs text-muted-foreground">Ближняя граница</div>
                    <div className="font-bold">{result.dof.nearFocus}м</div>
                  </div>
                  <div className="bg-background/30 rounded p-2 text-center">
                    <div className="text-xs text-muted-foreground">Дальняя граница</div>
                    <div className="font-bold">{result.dof.farFocus}м</div>
                  </div>
                  <div className="bg-background/30 rounded p-2 text-center">
                    <div className="text-xs text-muted-foreground">Общая ГРИП</div>
                    <div className="font-bold text-emerald-400">{result.dof.totalDoF}м</div>
                  </div>
                  <div className="bg-background/30 rounded p-2 text-center">
                    <div className="text-xs text-muted-foreground">Гиперфокал</div>
                    <div className="font-bold">{result.dof.hyperfocal}м</div>
                  </div>
                </div>
                
                {/* DOF Visualization */}
                <div className="mt-3 pt-3 border-t border-emerald-500/20">
                  <div className="relative h-8 bg-background/30 rounded">
                    <div 
                      className="absolute h-full bg-emerald-500/30 rounded"
                      style={{
                        left: `${Math.max(0, (result.dof.nearFocus / 10) * 100)}%`,
                        width: `${Math.min(100, (result.dof.totalDoF / 10) * 100)}%`
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
                      Фокусная зона
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Presets */}
          <div className="grid grid-cols-2 gap-2">
            <Card className="bg-orange-950/30 border-orange-500/20">
              <CardContent className="pt-3 pb-3">
                <div className="flex items-center gap-2 mb-1">
                  <Sun className="w-4 h-4 text-orange-400" />
                  <span className="text-sm font-medium">Золотой час</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {result.goldenHour.aperture} • {result.goldenHour.shutter} • ISO {result.goldenHour.iso}
                </div>
                <p className="text-[10px] text-orange-400/70 mt-1">{result.goldenHour.description}</p>
              </CardContent>
            </Card>
            <Card className="bg-indigo-950/30 border-indigo-500/20">
              <CardContent className="pt-3 pb-3">
                <div className="flex items-center gap-2 mb-1">
                  <Moon className="w-4 h-4 text-indigo-400" />
                  <span className="text-sm font-medium">Ночная съёмка</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {result.night.aperture} • {result.night.shutter} • ISO {result.night.iso}
                </div>
                <p className="text-[10px] text-indigo-400/70 mt-1">{result.night.description}</p>
              </CardContent>
            </Card>
          </div>

          {/* Recommendations */}
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader className="py-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="w-4 h-4 text-blue-400" />
                Рекомендации
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-1">
              {result.recommendations.map((rec, i) => (
                <div key={i} className="text-sm text-muted-foreground py-1 border-b border-slate-700/50 last:border-0">
                  {rec}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
