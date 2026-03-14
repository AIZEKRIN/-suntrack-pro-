'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Camera, Sun, Moon, Aperture, Clock, Lightbulb, Info } from 'lucide-react';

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

const lightLevels = [
  { ev: 16, label: '☀️ Яркое солнце', desc: 'Пляж, снег' },
  { ev: 15, label: '☀️ Солнечный день', desc: 'Ясное небо' },
  { ev: 14, label: '⛅ Переменная облачность', desc: 'Лёгкие облака' },
  { ev: 13, label: '☁️ Облачно', desc: 'Сплошная облачность' },
  { ev: 12, label: '🌥️ Пасмурно', desc: 'Тяжёлые облака' },
  { ev: 10, label: '🌆 Сумерки', desc: 'Рассвет/закат' },
  { ev: 8, label: '🏙️ Вечер', desc: 'После заката' },
  { ev: 6, label: '🌙 Поздний вечер', desc: 'Сумерки' },
  { ev: 4, label: '🌃 Ночь', desc: 'Городские огни' },
  { ev: 0, label: '🌑 Тёмная ночь', desc: 'Звёздное небо' },
];

const isoValues = [100, 200, 400, 800, 1600, 3200, 6400];
const apertureValues = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
const focalLengths = [14, 24, 35, 50, 85, 105, 135, 200, 300];

export function PhotoCalculator({ onCalculate, result }: PhotoCalculatorProps) {
  const [ev, setEv] = useState(15);
  const [iso, setIso] = useState(100);
  const [aperture, setAperture] = useState(16);
  const [focalLength, setFocalLength] = useState(50);
  const [showND, setShowND] = useState(false);

  const handleCalculate = () => {
    onCalculate({ ev, iso, aperture, focalLength });
  };

  const currentLight = lightLevels.find(l => l.ev === ev) || lightLevels[5];

  return (
    <div className="space-y-4">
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
              <span className="text-2xl">{currentLight.label}</span>
              <Badge variant="outline">EV {ev}</Badge>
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
          </div>
        </CardContent>
      </Card>

      {/* Camera Settings */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Camera className="w-4 h-4 text-blue-400" />
            Настройки камеры
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">ISO</label>
              <Select value={iso.toString()} onValueChange={(v) => setIso(parseInt(v))}>
                <SelectTrigger className="h-8">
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
                <SelectTrigger className="h-8">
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
                <SelectTrigger className="h-8">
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
          <Button onClick={handleCalculate} className="w-full">
            <Lightbulb className="w-4 h-4 mr-2" />
            Рассчитать
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <div className="space-y-3">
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
                  <div className="font-bold">{result.sunny16.iso}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Диафрагма</div>
                  <div className="font-bold">{result.sunny16.aperture}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Выдержка</div>
                  <div className="font-bold">{result.sunny16.shutter}</div>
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
                <div className="flex items-center gap-2 mb-2">
                  <Aperture className="w-4 h-4 text-emerald-400" />
                  <span className="font-medium">Глубина резкости</span>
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
                    <div className="font-bold">{result.dof.totalDoF}м</div>
                  </div>
                  <div className="bg-background/30 rounded p-2 text-center">
                    <div className="text-xs text-muted-foreground">Гиперфокал</div>
                    <div className="font-bold">{result.dof.hyperfocal}м</div>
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
                  f/{result.goldenHour.aperture} • {result.goldenHour.shutter} • ISO {result.goldenHour.iso}
                </div>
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
                <div key={i} className="text-sm text-muted-foreground">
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
