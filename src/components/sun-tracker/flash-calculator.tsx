'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Zap, Camera, Aperture, Ruler, Sun, Moon, Info, 
  ChevronDown, ChevronUp, Sparkles, AlertTriangle,
  Battery, Clock, Weight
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

const isoValues = [100, 200, 400, 800, 1600, 3200, 6400, 12800];
const apertureValues = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
const zoomValues = [24, 28, 35, 50, 70, 85, 105, 135, 200];
const shutterSpeeds = [
  { value: 1/8000, label: '1/8000' },
  { value: 1/4000, label: '1/4000' },
  { value: 1/2000, label: '1/2000' },
  { value: 1/1000, label: '1/1000' },
  { value: 1/500, label: '1/500' },
  { value: 1/250, label: '1/250' },
  { value: 1/125, label: '1/125' },
  { value: 1/60, label: '1/60' },
  { value: 1/30, label: '1/30' },
];

export function FlashCalculator({ onCalculate, result: externalResult }: FlashCalculatorProps) {
  // Database
  const [flashes, setFlashes] = useState<FlashInfo[]>([]);
  const [ndFilters, setNdFilters] = useState<NdFilter[]>([]);
  const [modifiers, setModifiers] = useState<Modifier[]>([]);
  const [ambientConditions, setAmbientConditions] = useState<AmbientCondition[]>([]);
  
  // Selected values
  const [flashId, setFlashId] = useState('godox-v1');
  const [distance, setDistance] = useState(3);
  const [aperture, setAperture] = useState(5.6);
  const [iso, setIso] = useState(100);
  const [ndFilterId, setNdFilterId] = useState<string>('none');
  const [modifierId, setModifierId] = useState('bare');
  const [flashZoom, setFlashZoom] = useState(50);
  const [ambientId, setAmbientId] = useState('medium');
  const [shutterSpeed, setShutterSpeed] = useState(1/250);
  
  // Result
  const [result, setResult] = useState<FlashCalculatorProps['result']>(null);
  const [loading, setLoading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  // Load database on mount
  useEffect(() => {
    fetch('/api/flash-calc', { method: 'POST' })
      .then(res => res.json())
      .then(data => {
        setFlashes(data.flashes);
        setNdFilters(data.ndFilters);
        setModifiers(data.modifiers);
        setAmbientConditions(data.ambientConditions);
      });
  }, []);
  
  const calculate = useCallback(async () => {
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
  }, [flashId, distance, aperture, iso, ndFilterId, modifierId, flashZoom, ambientId, shutterSpeed, ambientConditions, onCalculate]);
  
  // Auto-calculate on mount
  useEffect(() => {
    if (flashes.length > 0) {
      calculate();
    }
  }, [flashes.length, calculate]);
  
  const currentFlash = flashes.find(f => f.id === flashId);
  const currentNd = ndFilters.find(n => n.id === ndFilterId);
  const currentModifier = modifiers.find(m => m.id === modifierId);
  const currentAmbient = ambientConditions.find(a => a.id === ambientId);
  const displayResult = externalResult || result;
  
  // Power meter visualization
  const powerPercent = displayResult ? Math.round(displayResult.result.powerRatio * 100) : 0;
  const powerColor = powerPercent > 90 ? 'bg-red-500' : powerPercent > 70 ? 'bg-amber-500' : powerPercent > 30 ? 'bg-emerald-500' : 'bg-blue-500';
  
  return (
    <div className="space-y-4">
      {/* Flash Selection */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            Выберите вспышку
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <Select value={flashId} onValueChange={setFlashId}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(
                flashes.reduce((acc, flash) => {
                  if (!acc[flash.brand]) acc[flash.brand] = [];
                  acc[flash.brand].push(flash);
                  return acc;
                }, {} as Record<string, FlashInfo[]>)
              ).map(([brand, brandFlashes]) => (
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
              <Badge variant="outline" className="text-xs">
                GN {currentFlash.gn}
              </Badge>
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
          
          {/* ND Filter & Modifier */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground flex items-center gap-1">
                <Sun className="w-3 h-3" /> ND Фильтр
              </label>
              <Select value={ndFilterId} onValueChange={setNdFilterId}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Без фильтра" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Без фильтра</SelectItem>
                  {ndFilters.map(nd => (
                    <SelectItem key={nd.id} value={nd.id}>
                      {nd.name} ({nd.stops} ст.)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Модификатор</label>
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
          </div>
          
          {currentNd && (
            <div className="flex items-center gap-2 text-xs text-amber-400 bg-amber-500/10 rounded-lg px-3 py-2">
              <AlertTriangle className="w-4 h-4" />
              <span>ND {currentNd.name}: компенсация +{currentNd.stops} стопов мощности</span>
            </div>
          )}
          
          <Button onClick={calculate} className="w-full" disabled={loading}>
            <Sparkles className="w-4 h-4 mr-2" />
            Рассчитать настройки
          </Button>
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
                  {ambientConditions.map(amb => (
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
                  <div key={i} className="text-sm text-muted-foreground py-1">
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
