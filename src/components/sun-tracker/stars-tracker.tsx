'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Moon, Telescope, Sparkles } from 'lucide-react';

interface StarsTrackerProps {
  data: {
    milkyWay: {
      isVisible: boolean;
      position: string;
      riseTime: string;
      setTime: string;
      bestTime: string;
      coreVisible: boolean;
    };
    visibility: {
      quality: string;
      qualityDescription: string;
      bortleScale: number;
      limitingMagnitude: number;
    };
    moonInterference: {
      level: string;
      description: string;
    };
    planets: {
      name: string;
      visible: boolean;
      riseTime: string;
      setTime: string;
      magnitude: number;
    }[];
    meteorShowers: {
      name: string;
      peak: string;
      rate: number;
      active: boolean;
    }[];
    recommendations: string[];
  } | null;
}

export function StarsTracker({ data }: StarsTrackerProps) {
  if (!data) return null;

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return 'text-green-400';
      case 'good': return 'text-yellow-400';
      case 'moderate': return 'text-orange-400';
      default: return 'text-red-400';
    }
  };

  const getMoonLevelColor = (level: string) => {
    switch (level) {
      case 'none': return 'bg-green-500/20 text-green-400';
      case 'low': return 'bg-yellow-500/20 text-yellow-400';
      case 'moderate': return 'bg-orange-500/20 text-orange-400';
      default: return 'bg-red-500/20 text-red-400';
    }
  };

  return (
    <div className="space-y-4">
      {/* Milky Way */}
      <Card className="bg-gradient-to-br from-indigo-950/50 to-purple-950/30 border-indigo-500/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Telescope className="w-5 h-5 text-indigo-400" />
            Млечный Путь
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🌌</span>
              <div>
                <div className="font-medium">
                  {data.milkyWay.isVisible ? 'Виден' : 'Не виден'}
                </div>
                <div className="text-xs text-muted-foreground">{data.milkyWay.position}</div>
              </div>
            </div>
            {data.milkyWay.coreVisible && (
              <Badge className="bg-indigo-500/20 text-indigo-300">Ядро видимо</Badge>
            )}
          </div>
          
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-background/30 rounded-lg p-2">
              <div className="text-xs text-muted-foreground">Восход</div>
              <div className="font-medium">{data.milkyWay.riseTime}</div>
            </div>
            <div className="bg-background/30 rounded-lg p-2">
              <div className="text-xs text-muted-foreground">Лучшее</div>
              <div className="font-medium">{data.milkyWay.bestTime}</div>
            </div>
            <div className="bg-background/30 rounded-lg p-2">
              <div className="text-xs text-muted-foreground">Заход</div>
              <div className="font-medium">{data.milkyWay.setTime}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Visibility Conditions */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Star className="w-4 h-4 text-yellow-400" />
            Условия видимости
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Качество неба</span>
            <span className={`font-medium ${getQualityColor(data.visibility.quality)}`}>
              {data.visibility.qualityDescription}
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-background/30 rounded-lg p-2 text-center">
              <div className="text-xs text-muted-foreground">Шкала Бортля</div>
              <div className="text-xl font-bold">{data.visibility.bortleScale}</div>
              <div className="text-[10px] text-muted-foreground">({data.visibility.bortleScale <= 4 ? 'тёмное' : 'светлое'} небо)</div>
            </div>
            <div className="bg-background/30 rounded-lg p-2 text-center">
              <div className="text-xs text-muted-foreground">Пред. зв. величина</div>
              <div className="text-xl font-bold">{data.visibility.limitingMagnitude}</div>
              <div className="text-[10px] text-muted-foreground">m (невооружённый глаз)</div>
            </div>
          </div>
          
          <div className={`rounded-lg p-2 ${getMoonLevelColor(data.moonInterference.level)}`}>
            <div className="flex items-center gap-2">
              <Moon className="w-4 h-4" />
              <span className="text-sm">{data.moonInterference.description}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Planets */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm">🪐 Видимые планеты</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 gap-2">
            {data.planets.map((planet) => (
              <div 
                key={planet.name}
                className={`rounded-lg p-2 ${planet.visible ? 'bg-green-500/10 border border-green-500/30' : 'bg-background/30'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{planet.name}</span>
                  {planet.visible && <Badge variant="outline" className="text-xs">Видна</Badge>}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {planet.riseTime} - {planet.setTime}
                </div>
                <div className="text-xs text-yellow-400">mag {planet.magnitude}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Meteor Showers */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            Метеорные потоки
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-2">
          {data.meteorShowers.map((shower) => (
            <div 
              key={shower.name}
              className={`rounded-lg p-2 flex items-center justify-between ${shower.active ? 'bg-yellow-500/10 border border-yellow-500/30' : 'bg-background/30'}`}
            >
              <div>
                <div className="font-medium">{shower.name}</div>
                <div className="text-xs text-muted-foreground">Пик: {shower.peak}</div>
              </div>
              <div className="text-right">
                <div className="font-bold">{shower.rate}</div>
                <div className="text-xs text-muted-foreground">метеоров/ч</div>
                {shower.active && <Badge className="bg-yellow-500 text-black text-xs mt-1">Активен!</Badge>}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recommendations */}
      {data.recommendations.length > 0 && (
        <Card className="bg-indigo-950/30 border-indigo-500/20">
          <CardContent className="pt-4 space-y-1">
            {data.recommendations.map((rec, i) => (
              <p key={i} className="text-sm">{rec}</p>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
