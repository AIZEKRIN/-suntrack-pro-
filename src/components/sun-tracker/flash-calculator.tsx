'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { 
  Zap, Camera, Aperture, Ruler, Sun, Moon, Info, 
  ChevronDown, ChevronUp, Sparkles, AlertTriangle,
  Battery, Clock, Weight, History, Star, Trash2,
  Loader2, Plus, X, Palette
} from 'lucide-react';

interface FlashInfo {
  id: string;
  name: string;
  brand: string;
  gn: number;
  type: 'speedlight' | 'strobelight';
  ttl: boolean;
  hss: boolean;
}

interface NdFilter {
  id: string;
  stops: number;
  factor: number;
  name: string;
  transmission: string;
}

interface Modifier {
  id: string;
  loss: number;
  name: string;
  description: string;
}

interface Gel {
  id: string;
  name: string;
  colorTemp: number;
  stops: number;
  color: string;
}

interface AmbientCondition {
  id: string;
  ev: number;
  name: string;
  description: string;
}

interface FlashResult {
  power: { value: number; label: string; stops: number };
  powerRatio: number;
  maxDistance: number;
  minDistance: number;
  effectiveGN: number;
  gnISO: number;
  ndCompensation: number;
  needsHss: boolean;
  hssPenalty: number;
  apertureRange: { min: number; recommended: number; max: number };
  recommendations: string[];
  ambientEv: number;
}

interface MultiFlashSetup {
  id: string;
  flashId: string;
  distance: number;
  modifierId: string;
  gelId: string;
  zoom: number;
}

interface FlashCalculatorProps {
  onCalculate?: (params: { flashId: string; distance: number; aperture: number; iso: number; nd: string | null; modifier: string; zoom: number; ambient: number; shutter: number }) => void;
  result?: {
    flash: FlashInfo & { gnZoom: number; minPower: number; maxPower: number; powerSteps: number[]; rechargeTime: number; battery: string; weight: number };
    ndFilter: (NdFilter & { id: string }) | null;
    modifier: Modifier & { id: string };
    input: { distance: number; aperture: number; iso: number; flashZoom: number; ambientEv: number; shutterSpeed: number };
    result: FlashResult;
    quickReference: { powerLabel: string; powerStops: number; explanation: string; withND: string | null; hssNote: string | null };
  } | null;
}

interface HistoryItem {
  id: string;
  timestamp: Date;
  params: {
    flashId: string;
    distance: number;
    aperture: number;
    iso: number;
    ndFilterId: string;
    modifierId: string;
    flashZoom: number;
    shutterSpeed: number;
  };
  result: FlashCalculatorProps['result'];
  isFavorite: boolean;
}

const isoValues = [100, 200, 400, 800, 1600, 3200, 6400, 12800];
const apertureValues = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22, 32];
const zoomValues = [24, 28, 35, 50, 70, 85, 105, 135, 200];
const shutterSpeeds = [
  { value: 0.000125, label: '1/8000' },
  { value: 0.00025, label: '1/4000' },
  { value: 0.0005, label: '1/2000' },
  { value: 0.001, label: '1/1000' },
  { value: 0.002, label: '1/500' },
  { value: 0.004, label: '1/250' },
  { value: 0.008, label: '1/125' },
  { value: 0.0167, label: '1/60' },
  { value: 0.033, label: '1/30' },
];

export function FlashCalculator({ onCalculate, result: externalResult }: FlashCalculatorProps) {
  // Database
  const [flashes, setFlashes] = useState<FlashInfo[]>([]);
  const [ndFilters, setNdFilters] = useState<NdFilter[]>([]);
  const [modifiers, setModifiers] = useState<Modifier[]>([]);
  const [gels, setGels] = useState<Gel[]>([]);
  const [ambientConditions, setAmbientConditions] = useState<AmbientCondition[]>([]);
  
  // Selected values
  const [flashId, setFlashId] = useState('godox-v1');
  const [distance, setDistance] = useState(3);
  const [aperture, setAperture] = useState(5.6);
  const [iso, setIso] = useState(100);
  const [ndFilterId, setNdFilterId] = useState<string>('none');
  const [modifierId, setModifierId] = useState('bare');
  const [gelId, setGelId] = useState<string>('none');
  const [flashZoom, setFlashZoom] = useState(50);
  const [ambientId, setAmbientId] = useState('medium');
  const [shutterSpeed, setShutterSpeed] = useState(0.004);
  
  // Multi-flash mode
  const [multiFlashMode, setMultiFlashMode] = useState(false);
  const [multiFlashSetups, setMultiFlashSetups] = useState<MultiFlashSetup[]>([]);
  
  // UI State
  const [result, setResult] = useState<FlashCalculatorProps['result']>(null);
  const [loading, setLoading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [autoCalculate, setAutoCalculate] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [dbLoaded, setDbLoaded] = useState(false);
  
  // Load database on mount
  useEffect(() => {
    fetch('/api/flash-calc', { method: 'POST' })
      .then(res => res.json())
      .then(data => {
        setFlashes(data.flashes);
        setNdFilters(data.ndFilters);
        setModifiers(data.modifiers);
        setAmbientConditions(data.ambientConditions || []);
        // Initialize gels
        setGels([
          { id: 'none', name: 'Без геля', colorTemp: 0, stops: 0, color: 'transparent' },
          { id: 'cto-full', name: 'CTO Full', colorTemp: 3200, stops: 0.5, color: '#ff8c00' },
          { id: 'cto-half', name: 'CTO 1/2', colorTemp: 3800, stops: 0.3, color: '#ffa500' },
          { id: 'cto-quarter', name: 'CTO 1/4', colorTemp: 4500, stops: 0.2, color: '#ffcc00' },
          { id: 'ctb-full', name: 'CTB Full', colorTemp: 5500, stops: 0.7, color: '#00bfff' },
          { id: 'ctb-half', name: 'CTB 1/2', colorTemp: 6000, stops: 0.4, color: '#87ceeb' },
          { id: 'plus-green', name: 'Plus Green', colorTemp: 0, stops: 0.3, color: '#00ff00' },
          { id: 'creative-red', name: 'Creative Red', colorTemp: 0, stops: 0.5, color: '#ff0000' },
          { id: 'creative-blue', name: 'Creative Blue', colorTemp: 0, stops: 0.5, color: '#0000ff' },
          { id: 'creative-purple', name: 'Creative Purple', colorTemp: 0, stops: 0.5, color: '#800080' },
        ]);
        setDbLoaded(true);
      });
  }, []);
  
  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('flashCalcHistory');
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
      localStorage.setItem('flashCalcHistory', JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save history:', e);
    }
  }, [history]);
  
  const calculate = useCallback(async () => {
    if (!dbLoaded || flashes.length === 0) return;
    
    setLoading(true);
    try {
      const ambient = ambientConditions.find(a => a.id === ambientId)?.ev || 12;
      const params = new URLSearchParams({
        flash: flashId,
        distance: distance.toString(),
        aperture: aperture.toString(),
        iso: iso.toString(),
        modifier: modifierId,
        zoom: flashZoom.toString(),
        ambient: ambient.toString(),
        shutter: shutterSpeed.toString()
      });
      
      if (ndFilterId && ndFilterId !== 'none') {
        params.set('nd', ndFilterId);
      }
      
      const res = await fetch(`/api/flash-calc?${params}`);
      const data = await res.json();
      setResult(data);
      
      // Add to history
      if (data) {
        setHistory(prev => {
          const newItem: HistoryItem = {
            id: Date.now().toString(),
            timestamp: new Date(),
            params: {
              flashId, distance, aperture, iso, ndFilterId, modifierId, flashZoom, shutterSpeed
            },
            result: data,
            isFavorite: false
          };
          const updated = [newItem, ...prev.filter(h => !h.isFavorite)].slice(0, 20);
          const favorites = prev.filter(h => h.isFavorite);
          return [...favorites, ...updated.filter(h => !favorites.some(f => f.id === h.id))];
        });
      }
      
      onCalculate?.({
        flashId,
        distance,
        aperture,
        iso,
        nd: ndFilterId || null,
        modifier: modifierId,
        zoom: flashZoom,
        ambient,
        shutter: shutterSpeed
      });
    } catch (error) {
      console.error('Flash calculation error:', error);
    } finally {
      setLoading(false);
    }
  }, [flashId, distance, aperture, iso, ndFilterId, modifierId, flashZoom, ambientId, shutterSpeed, ambientConditions, onCalculate, dbLoaded, flashes.length]);
  
  // Auto-calculate on mount and when params change
  useEffect(() => {
    if (dbLoaded && flashes.length > 0 && autoCalculate) {
      const timer = setTimeout(calculate, 300);
      return () => clearTimeout(timer);
    }
  }, [flashId, distance, aperture, iso, ndFilterId, modifierId, flashZoom, ambientId, shutterSpeed, dbLoaded, flashes.length, autoCalculate, calculate]);
  
  // Multi-flash functions
  const addFlashSetup = () => {
    setMultiFlashSetups(prev => [...prev, {
      id: Date.now().toString(),
      flashId: 'godox-v1',
      distance: 3,
      modifierId: 'bare',
      gelId: 'none',
      zoom: 50
    }]);
  };
  
  const removeFlashSetup = (id: string) => {
    setMultiFlashSetups(prev => prev.filter(s => s.id !== id));
  };
  
  const updateFlashSetup = (id: string, updates: Partial<MultiFlashSetup>) => {
    setMultiFlashSetups(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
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
    setFlashId(item.params.flashId);
    setDistance(item.params.distance);
    setAperture(item.params.aperture);
    setIso(item.params.iso);
    setNdFilterId(item.params.ndFilterId);
    setModifierId(item.params.modifierId);
    setFlashZoom(item.params.flashZoom);
    setShutterSpeed(item.params.shutterSpeed);
    setShowHistory(false);
  };
  
  const currentFlash = flashes.find(f => f.id === flashId);
  const currentNd = ndFilters.find(n => n.id === ndFilterId);
  const currentModifier = modifiers.find(m => m.id === modifierId);
  const currentGel = gels.find(g => g.id === gelId);
  const currentAmbient = ambientConditions.find(a => a.id === ambientId);
  const displayResult = externalResult || result;
  
  // Power meter visualization
  const powerPercent = displayResult ? Math.round(displayResult.result.powerRatio * 100) : 0;
  const powerColor = powerPercent > 90 ? 'bg-red-500' : powerPercent > 70 ? 'bg-amber-500' : powerPercent > 30 ? 'bg-emerald-500' : 'bg-blue-500';
  
  // Group flashes by brand
  const groupedFlashes = flashes.reduce((acc, flash) => {
    if (!acc[flash.brand]) acc[flash.brand] = [];
    acc[flash.brand].push(flash);
    return acc;
  }, {} as Record<string, FlashInfo[]>);
  
  if (!dbLoaded) {
    return (
      <Card className="bg-slate-900/50 border-slate-700">
        <CardContent className="pt-6">
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Загрузка базы данных...</span>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <div className="space-y-4">
      {/* Header with Auto-Calculate Toggle */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardContent className="pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Switch
                checked={autoCalculate}
                onCheckedChange={setAutoCalculate}
                id="auto-calc-flash"
              />
              <Label htmlFor="auto-calc-flash" className="text-sm">
                Автопересчёт
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowHistory(!showHistory)}
                className="text-xs"
              >
                <History className="w-4 h-4 mr-1" />
                История
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMultiFlashMode(!multiFlashMode)}
                className="text-xs"
              >
                <Plus className="w-4 h-4 mr-1" />
                Мульти
              </Button>
            </div>
          </div>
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
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setHistory(h => h.filter(h => h.isFavorite))} 
                className="text-xs text-red-400"
              >
                <Trash2 className="w-3 h-3 mr-1" />
                Очистить
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="max-h-48 overflow-y-auto space-y-2">
              {history.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">История пуста</p>
              ) : (
                history.map(item => {
                  const flash = flashes.find(f => f.id === item.params.flashId);
                  return (
                    <div 
                      key={item.id}
                      className="flex items-center justify-between bg-background/30 rounded-lg p-2 hover:bg-background/50 cursor-pointer"
                      onClick={() => loadFromHistory(item)}
                    >
                      <div className="flex-1">
                        <div className="text-xs font-medium">{flash?.name || item.params.flashId}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {item.params.distance}м • f/{item.params.aperture} • ISO {item.params.iso}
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
                          className="h-6 w-6 p-0 text-red-400"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Multi-Flash Mode */}
      {multiFlashMode && (
        <Card className="bg-purple-950/30 border-purple-500/20">
          <CardHeader className="py-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <Zap className="w-4 h-4 text-purple-400" />
                Мульти-вспышки ({multiFlashSetups.length + 1})
              </CardTitle>
              <Button variant="outline" size="sm" onClick={addFlashSetup} className="text-xs">
                <Plus className="w-3 h-3 mr-1" />
                Добавить
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0 space-y-2">
            {multiFlashSetups.map((setup, index) => (
              <div key={setup.id} className="bg-background/30 rounded-lg p-2 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Вспышка {index + 2}</span>
                  <Button variant="ghost" size="sm" onClick={() => removeFlashSetup(setup.id)} className="h-6 w-6 p-0 text-red-400">
                    <X className="w-3 h-3" />
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Select value={setup.flashId} onValueChange={(v) => updateFlashSetup(setup.id, { flashId: v })}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(groupedFlashes).map(([brand, brandFlashes]) => (
                        <div key={brand}>
                          <div className="px-2 py-1 text-xs font-semibold text-muted-foreground">{brand}</div>
                          {brandFlashes.map(f => (
                            <SelectItem key={f.id} value={f.id} className="text-xs">{f.name}</SelectItem>
                          ))}
                        </div>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    value={setup.distance}
                    onChange={(e) => updateFlashSetup(setup.id, { distance: parseFloat(e.target.value) || 1 })}
                    className="h-8 text-xs"
                    placeholder="Дист. (м)"
                  />
                </div>
              </div>
            ))}
            <p className="text-xs text-muted-foreground">
              💡 Общая мощность делится между {multiFlashSetups.length + 1} вспышками
            </p>
          </CardContent>
        </Card>
      )}
      
      {/* Flash Selection */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            Выберите вспышку
            {loading && <Loader2 className="w-4 h-4 animate-spin text-amber-400" />}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <Select value={flashId} onValueChange={setFlashId}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(groupedFlashes).map(([brand, brandFlashes]) => (
                <div key={brand}>
                  <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">
                    {brand}
                  </div>
                  {brandFlashes.map(flash => (
                    <SelectItem key={flash.id} value={flash.id}>
                      <div className="flex items-center justify-between gap-2">
                        <span>{flash.name}</span>
                        <span className="text-xs text-muted-foreground">GN{flash.gn}</span>
                      </div>
                    </SelectItem>
                  ))}
                </div>
              ))}
            </SelectContent>
          </Select>
          
          {currentFlash && (
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="outline" className="text-xs">GN {currentFlash.gn}</Badge>
              <Badge variant="outline" className="text-xs">
                {currentFlash.type === 'speedlight' ? '📷 Speedlight' : '💡 Моноблок'}
              </Badge>
              {currentFlash.ttl && <Badge variant="outline" className="text-xs text-green-400">TTL</Badge>}
              {currentFlash.hss && <Badge variant="outline" className="text-xs text-blue-400">HSS</Badge>}
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Main Settings */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Camera className="w-4 h-4 text-blue-400" />
            Параметры съёмки
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          {/* Distance */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <Ruler className="w-3 h-3" /> Дистанция до объекта
              </Label>
              <span className="text-sm font-bold">{distance} м</span>
            </div>
            <Slider
              value={[distance]}
              onValueChange={([v]) => setDistance(v)}
              min={0.5}
              max={30}
              step={0.5}
              className="w-full"
            />
          </div>
          
          {/* ISO, Aperture, Shutter */}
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
              <label className="text-xs text-muted-foreground">Выдержка</label>
              <Select value={shutterSpeed.toString()} onValueChange={(v) => setShutterSpeed(parseFloat(v))}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {shutterSpeeds.map(s => (
                    <SelectItem key={s.value} value={s.value.toString()}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* ND Filter, Modifier, Gel */}
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground flex items-center gap-1">
                <Sun className="w-3 h-3" /> ND
              </label>
              <Select value={ndFilterId} onValueChange={setNdFilterId}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Без" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Без фильтра</SelectItem>
                  {ndFilters.map(nd => (
                    <SelectItem key={nd.id} value={nd.id}>
                      {nd.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Модиф.</label>
              <Select value={modifierId} onValueChange={setModifierId}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {modifiers.map(mod => (
                    <SelectItem key={mod.id} value={mod.id}>
                      {mod.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground flex items-center gap-1">
                <Palette className="w-3 h-3" /> Гель
              </label>
              <Select value={gelId} onValueChange={setGelId}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {gels.map(gel => (
                    <SelectItem key={gel.id} value={gel.id}>
                      <div className="flex items-center gap-2">
                        {gel.id !== 'none' && (
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: gel.color }} />
                        )}
                        {gel.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {currentNd && (
            <div className="flex items-center gap-2 text-xs text-amber-400 bg-amber-500/10 rounded-lg px-3 py-2">
              <AlertTriangle className="w-4 h-4" />
              <span>ND {currentNd.name}: компенсация +{currentNd.stops} стопов мощности</span>
            </div>
          )}
          
          {currentGel && currentGel.id !== 'none' && (
            <div className="flex items-center gap-2 text-xs bg-background/30 rounded-lg px-3 py-2">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: currentGel.color }} />
              <span>{currentGel.name}: потеря {currentGel.stops} стопов</span>
            </div>
          )}
          
          {!autoCalculate && (
            <Button onClick={calculate} className="w-full" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
              Рассчитать настройки
            </Button>
          )}
        </CardContent>
      </Card>
      
      {/* Advanced Settings */}
      <Card className="bg-slate-900/50 border-slate-700">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full p-3 flex items-center justify-between"
        >
          <span className="text-sm font-medium">Расширенные настройки</span>
          {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        
        {showAdvanced && (
          <CardContent className="pt-0 space-y-3">
            {/* Flash Zoom */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs text-muted-foreground">Зум вспышки</Label>
                <span className="text-sm font-bold">{flashZoom} мм</span>
              </div>
              <Slider
                value={[flashZoom]}
                onValueChange={([v]) => setFlashZoom(v)}
                min={24}
                max={200}
                step={1}
                className="w-full"
              />
            </div>
            
            {/* Ambient Light */}
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Окружающий свет</label>
              <Select value={ambientId} onValueChange={setAmbientId}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(ambientConditions.length > 0 ? ambientConditions : [
                    { id: 'bright', ev: 15, name: '☀️ Яркое солнце', description: 'Улица' },
                    { id: 'cloudy', ev: 12, name: '☁️ Облачно', description: 'Мягкий свет' },
                    { id: 'medium', ev: 10, name: '🌤️ Переменная облачность', description: 'Средний' },
                    { id: 'indoor', ev: 7, name: '🏠 В помещении', description: 'Дневной свет' },
                    { id: 'dim', ev: 5, name: '🌙 Сумерки', description: 'Низкий свет' },
                    { id: 'night', ev: 2, name: '🌑 Ночь', description: 'Тёмно' },
                  ]).map(amb => (
                    <SelectItem key={amb.id} value={amb.id}>
                      {amb.name} — {amb.description}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        )}
      </Card>
      
      {/* Results */}
      {displayResult && (
        <div className="space-y-3">
          {/* Power Result */}
          <Card className="bg-gradient-to-br from-yellow-950/30 to-orange-950/30 border-yellow-500/30">
            <CardContent className="pt-4">
              <div className="text-center mb-3">
                <div className="text-xs text-muted-foreground mb-1">Рекомендуемая мощность</div>
                <div className="text-4xl font-bold text-yellow-400">{displayResult.result.power.label}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {displayResult.quickReference.explanation}
                </div>
              </div>
              
              {/* Power Meter */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Мин. мощность</span>
                  <span>Макс. мощность</span>
                </div>
                <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${powerColor} transition-all duration-500`}
                    style={{ width: `${Math.min(100, powerPercent)}%` }}
                  />
                </div>
                <div className="text-center text-xs">
                  <span className={powerPercent > 90 ? 'text-red-400' : powerPercent > 70 ? 'text-amber-400' : 'text-emerald-400'}>
                    ~{powerPercent}% мощности
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Quick Info */}
          <div className="grid grid-cols-2 gap-2">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="pt-3 pb-3 text-center">
                <div className="text-xs text-muted-foreground">Эффект. GN</div>
                <div className="text-xl font-bold text-blue-400">{displayResult.result.effectiveGN}</div>
                <div className="text-xs text-muted-foreground">м (ISO {iso})</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="pt-3 pb-3 text-center">
                <div className="text-xs text-muted-foreground">Макс. дистанция</div>
                <div className="text-xl font-bold text-emerald-400">{displayResult.result.maxDistance}</div>
                <div className="text-xs text-muted-foreground">м при f/{aperture}</div>
              </CardContent>
            </Card>
          </div>
          
          {/* HSS & ND Info */}
          {(displayResult.result.needsHss || displayResult.result.ndCompensation > 0) && (
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="pt-3 space-y-2">
                {displayResult.result.needsHss && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">HSS режим</span>
                    <Badge variant="outline" className="text-blue-400">Активен (-{displayResult.result.hssPenalty} ст.)</Badge>
                  </div>
                )}
                {displayResult.result.ndCompensation > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">ND компенсация</span>
                    <Badge variant="outline" className="text-amber-400">+{displayResult.result.ndCompensation} стопов</Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
          
          {/* Aperture Range */}
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader className="py-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Aperture className="w-4 h-4 text-purple-400" />
                Диафрагма для этой дистанции
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-background/30 rounded-lg p-2">
                  <div className="text-xs text-muted-foreground">Мин. (полн.)</div>
                  <div className="font-bold">f/{displayResult.result.apertureRange.min}</div>
                </div>
                <div className="bg-purple-500/10 rounded-lg p-2 border border-purple-500/30">
                  <div className="text-xs text-purple-400">Рекомендуется</div>
                  <div className="font-bold text-purple-400">f/{displayResult.result.apertureRange.recommended}</div>
                </div>
                <div className="bg-background/30 rounded-lg p-2">
                  <div className="text-xs text-muted-foreground">Макс. (1/2)</div>
                  <div className="font-bold">f/{displayResult.result.apertureRange.max}</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Recommendations */}
          {displayResult.result.recommendations.length > 0 && (
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader className="py-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Info className="w-4 h-4 text-blue-400" />
                  Рекомендации
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-1">
                {displayResult.result.recommendations.map((rec, i) => (
                  <div key={i} className="text-sm text-muted-foreground py-1 border-b border-slate-700/50 last:border-0">
                    {rec}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
          
          {/* Flash Info */}
          {displayResult.flash && (
            <Card className="bg-slate-900/50 border-slate-700">
              <CardContent className="pt-3">
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div>
                    <Battery className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                    <div className="text-muted-foreground">Аккумулятор</div>
                    <div className="font-medium">{displayResult.flash.battery}</div>
                  </div>
                  <div>
                    <Clock className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                    <div className="text-muted-foreground">Перезарядка</div>
                    <div className="font-medium">{displayResult.flash.rechargeTime}с</div>
                  </div>
                  <div>
                    <Weight className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                    <div className="text-muted-foreground">Вес</div>
                    <div className="font-medium">{displayResult.flash.weight}г</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
