'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Waves, Clock, Sun, ChevronDown, ChevronUp } from 'lucide-react';

interface TidesTrackerProps {
  data: {
    current: {
      type: 'high' | 'low' | 'rising' | 'falling';
      height: number;
      time: string;
    };
    nextTide: {
      type: 'high' | 'low';
      time: string;
      height: number;
      timeUntil: string;
    };
    todayTides: {
      time: string;
      type: 'high' | 'low';
      height: number;
    }[];
    tomorrowTides: {
      time: string;
      type: 'high' | 'low';
      height: number;
    }[];
    recommendations: string[];
    beachConditions: {
      sandExposed: boolean;
      goodForReflection: boolean;
      safeForWalking: boolean;
    };
  } | null;
}

export function TidesTracker({ data }: TidesTrackerProps) {
  if (!data) return null;

  const getTideTypeLabel = (type: string) => {
    switch (type) {
      case 'high': return 'Прилив';
      case 'low': return 'Отлив';
      case 'rising': return 'Прилив растёт';
      default: return 'Отлив падает';
    }
  };

  return (
    <Card className="bg-gradient-to-br from-cyan-950/50 to-blue-950/30 border-cyan-500/20">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Waves className="w-5 h-5 text-cyan-400" />
          Приливы и отливы
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Tide */}
        <div className="flex items-center justify-between bg-background/30 rounded-lg p-3">
          <div className="flex items-center gap-2">
            {data.current.type === 'high' ? <ChevronUp className="w-5 h-5 text-blue-400" /> : 
             data.current.type === 'low' ? <ChevronDown className="w-5 h-5 text-orange-400" /> :
             <Waves className="w-5 h-5 text-cyan-400" />}
            <div>
              <div className="font-medium">{getTideTypeLabel(data.current.type)}</div>
              <div className="text-xs text-muted-foreground">Сейчас</div>
            </div>
          </div>
          <div className="text-2xl font-bold">{data.current.height}м</div>
        </div>

        {/* Next Tide */}
        <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-muted-foreground">
                Следующий {data.nextTide.type === 'high' ? 'прилив' : 'отлив'}
              </div>
              <div className="font-bold">{data.nextTide.time}</div>
            </div>
            <div className="text-right">
              <div className="font-medium">{data.nextTide.height}м</div>
              <div className="text-xs text-muted-foreground">через {data.nextTide.timeUntil}</div>
            </div>
          </div>
        </div>

        {/* Today's Tides */}
        <div className="space-y-2">
          <div className="text-sm font-medium">Сегодня</div>
          <div className="grid grid-cols-4 gap-1">
            {data.todayTides.map((tide, i) => (
              <div 
                key={i}
                className={`rounded-lg p-2 text-center ${
                  tide.type === 'high' ? 'bg-blue-500/20' : 'bg-orange-500/20'
                }`}
              >
                <div className="text-xs font-medium">{tide.time}</div>
                <div className="text-sm">{tide.height}м</div>
                <Badge variant="outline" className="text-[10px] mt-1">
                  {tide.type === 'high' ? '↑' : '↓'}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Tomorrow */}
        <div className="space-y-2">
          <div className="text-sm font-medium">Завтра</div>
          <div className="grid grid-cols-2 gap-2">
            {data.tomorrowTides.map((tide, i) => (
              <div 
                key={i}
                className={`rounded-lg p-2 flex items-center justify-between ${
                  tide.type === 'high' ? 'bg-blue-500/10' : 'bg-orange-500/10'
                }`}
              >
                <div className="flex items-center gap-2">
                  {tide.type === 'high' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  <span className="text-sm">{tide.time}</span>
                </div>
                <span className="font-medium">{tide.height}м</span>
              </div>
            ))}
          </div>
        </div>

        {/* Beach Conditions */}
        <div className="space-y-2">
          <div className="text-sm font-medium flex items-center gap-2">
            <Sun className="w-4 h-4 text-yellow-400" />
            Условия на пляже
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className={`rounded-lg p-2 text-center ${data.beachConditions.sandExposed ? 'bg-yellow-500/10 border border-yellow-500/30' : 'bg-background/30'}`}>
              <div className="text-lg">🏖️</div>
              <div className="text-xs">Песок</div>
              <div className="text-xs text-muted-foreground">
                {data.beachConditions.sandExposed ? 'Обнажён' : 'В воде'}
              </div>
            </div>
            <div className={`rounded-lg p-2 text-center ${data.beachConditions.goodForReflection ? 'bg-cyan-500/10 border border-cyan-500/30' : 'bg-background/30'}`}>
              <div className="text-lg">💧</div>
              <div className="text-xs">Отражения</div>
              <div className="text-xs text-muted-foreground">
                {data.beachConditions.goodForReflection ? 'Отлично' : 'Нет'}
              </div>
            </div>
            <div className={`rounded-lg p-2 text-center ${data.beachConditions.safeForWalking ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
              <div className="text-lg">🚶</div>
              <div className="text-xs">Прогулка</div>
              <div className="text-xs text-muted-foreground">
                {data.beachConditions.safeForWalking ? 'Безопасно' : 'Осторожно'}
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {data.recommendations.length > 0 && (
          <div className="space-y-1">
            {data.recommendations.map((rec, i) => (
              <p key={i} className="text-sm text-muted-foreground">{rec}</p>
            ))}
          </div>
        )}

        {/* Photography Tips */}
        <div className="bg-cyan-500/10 rounded-lg p-3 text-xs text-muted-foreground">
          <p>📸 Для съёмки на пляже: лучшее время — за час до/после отлива</p>
          <p>🌅 Отражения лучше всего в мокром песке во время отлива</p>
        </div>
      </CardContent>
    </Card>
  );
}
