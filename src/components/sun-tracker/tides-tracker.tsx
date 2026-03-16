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
      case 'rising': return 'Прилив нарастает';
      default: return 'Отлив убывает';
    }
  };

  const formatHeight = (height: number) => {
    return height.toFixed(2);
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
        {/* Current Tide - увеличено */}
        <div className="flex items-center justify-between bg-background/30 rounded-xl p-4">
          <div className="flex items-center gap-3">
            {data.current.type === 'high' ? (
              <ChevronUp className="w-6 h-6 text-blue-400" />
            ) : data.current.type === 'low' ? (
              <ChevronDown className="w-6 h-6 text-orange-400" />
            ) : (
              <Waves className="w-6 h-6 text-cyan-400 animate-pulse" />
            )}
            <div>
              <div className="font-semibold">{getTideTypeLabel(data.current.type)}</div>
              <div className="text-xs text-muted-foreground">Текущий уровень</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-cyan-400">{formatHeight(data.current.height)}</div>
            <div className="text-xs text-muted-foreground">метров</div>
          </div>
        </div>

        {/* Next Tide - увеличено */}
        <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-muted-foreground">
                Следующий {data.nextTide.type === 'high' ? 'прилив ↑' : 'отлив ↓'}
              </div>
              <div className="text-2xl font-bold text-cyan-400">{data.nextTide.time}</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{formatHeight(data.nextTide.height)} м</div>
              <div className="text-sm text-muted-foreground">через {data.nextTide.timeUntil}</div>
            </div>
          </div>
        </div>

        {/* Today's Tides - исправлено с увеличенными ячейками */}
        <div className="space-y-2">
          <div className="text-sm font-medium">Сегодня</div>
          <div className="grid grid-cols-2 gap-2">
            {data.todayTides.map((tide, i) => (
              <div 
                key={i}
                className={`rounded-xl p-3 flex items-center justify-between ${
                  tide.type === 'high' ? 'bg-blue-500/20 border border-blue-500/30' : 'bg-orange-500/20 border border-orange-500/30'
                }`}
              >
                <div className="flex items-center gap-2">
                  {tide.type === 'high' ? (
                    <ChevronUp className="w-5 h-5 text-blue-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-orange-400" />
                  )}
                  <span className="font-medium">{tide.time}</span>
                </div>
                <Badge variant="outline" className="text-base font-bold px-2">
                  {formatHeight(tide.height)} м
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
                className={`rounded-xl p-3 flex items-center justify-between ${
                  tide.type === 'high' ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-orange-500/10 border border-orange-500/20'
                }`}
              >
                <div className="flex items-center gap-2">
                  {tide.type === 'high' ? (
                    <ChevronUp className="w-4 h-4 text-blue-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-orange-400" />
                  )}
                  <span className="text-sm">{tide.time}</span>
                </div>
                <span className="font-medium">{formatHeight(tide.height)} м</span>
              </div>
            ))}
          </div>
        </div>

        {/* Beach Conditions - увеличено */}
        <div className="space-y-2">
          <div className="text-sm font-medium flex items-center gap-2">
            <Sun className="w-4 h-4 text-yellow-400" />
            Условия на пляже
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className={`rounded-xl p-3 text-center min-h-[80px] flex flex-col justify-center ${data.beachConditions.sandExposed ? 'bg-yellow-500/10 border border-yellow-500/30' : 'bg-background/30'}`}>
              <div className="text-2xl mb-1">🏖️</div>
              <div className="text-xs font-medium">Песок</div>
              <div className="text-xs text-muted-foreground mt-1">
                {data.beachConditions.sandExposed ? 'Обнажён' : 'В воде'}
              </div>
            </div>
            <div className={`rounded-xl p-3 text-center min-h-[80px] flex flex-col justify-center ${data.beachConditions.goodForReflection ? 'bg-cyan-500/10 border border-cyan-500/30' : 'bg-background/30'}`}>
              <div className="text-2xl mb-1">💧</div>
              <div className="text-xs font-medium">Отражения</div>
              <div className="text-xs text-muted-foreground mt-1">
                {data.beachConditions.goodForReflection ? 'Отлично' : 'Нет'}
              </div>
            </div>
            <div className={`rounded-xl p-3 text-center min-h-[80px] flex flex-col justify-center ${data.beachConditions.safeForWalking ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
              <div className="text-2xl mb-1">🚶</div>
              <div className="text-xs font-medium">Прогулка</div>
              <div className="text-xs text-muted-foreground mt-1">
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
        <div className="bg-cyan-500/10 rounded-xl p-3 text-xs text-muted-foreground space-y-1">
          <p>📸 Для съёмки на пляже: лучшее время — за час до/после отлива</p>
          <p>🌅 Отражения лучше всего в мокром песке во время отлива</p>
        </div>
      </CardContent>
    </Card>
  );
}
