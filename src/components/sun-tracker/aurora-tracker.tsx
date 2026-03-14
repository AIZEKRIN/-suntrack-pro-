'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Sparkles, MapPin, Clock, TrendingUp } from 'lucide-react';

interface AuroraTrackerProps {
  data: {
    kpIndex: number;
    kpLevel: string;
    probability: number;
    visibility: { low: number; high: number };
    forecast: { time: string; kp: number }[];
    recommendation: string;
    isVisible: boolean;
    bestViewingTime: string;
    activity: 'low' | 'moderate' | 'high' | 'extreme';
  } | null;
  latitude: number;
}

export function AuroraTracker({ data, latitude }: AuroraTrackerProps) {
  if (!data) return null;

  const getActivityColor = (activity: string) => {
    switch (activity) {
      case 'extreme': return 'from-purple-500 to-pink-500';
      case 'high': return 'from-green-400 to-emerald-500';
      case 'moderate': return 'from-yellow-400 to-orange-500';
      default: return 'from-slate-400 to-slate-500';
    }
  };

  const getKPColor = (kp: number) => {
    if (kp >= 7) return 'text-purple-400';
    if (kp >= 5) return 'text-green-400';
    if (kp >= 3) return 'text-yellow-400';
    return 'text-slate-400';
  };

  return (
    <Card className="bg-gradient-to-br from-purple-950/50 to-indigo-950/30 border-purple-500/20">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-400" />
          Северное сияние
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current KP Index */}
        <div className="text-center py-4">
          <div className="text-5xl font-bold mb-1">
            <span className={getKPColor(data.kpIndex)}>{data.kpIndex}</span>
            <span className="text-lg text-muted-foreground ml-1">KP</span>
          </div>
          <Badge 
            className={`bg-gradient-to-r ${getActivityColor(data.activity)} text-white`}
          >
            {data.kpLevel}
          </Badge>
        </div>

        {/* Probability */}
        {data.isVisible && (
          <div className="bg-background/30 rounded-lg p-3">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Вероятность видимости</span>
              <span className="font-medium">{data.probability}%</span>
            </div>
            <Progress value={data.probability} className="h-2" />
          </div>
        )}

        {/* Visibility */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-background/30 rounded-lg p-2 text-center">
            <div className="text-xs text-muted-foreground">Видно от</div>
            <div className="font-bold">{data.visibility.low}° с.ш.</div>
          </div>
          <div className="bg-background/30 rounded-lg p-2 text-center">
            <div className="text-xs text-muted-foreground">Ваша широта</div>
            <div className="font-bold">{Math.abs(latitude).toFixed(1)}° {latitude > 0 ? 'с.ш.' : 'ю.ш.'}</div>
          </div>
        </div>

        {/* Best Time */}
        <div className="bg-background/30 rounded-lg p-2 flex items-center gap-2">
          <Clock className="w-4 h-4 text-purple-400" />
          <div>
            <div className="text-xs text-muted-foreground">Лучшее время</div>
            <div className="font-medium">{data.bestViewingTime}</div>
          </div>
        </div>

        {/* Forecast */}
        <div className="space-y-2">
          <div className="text-sm text-muted-foreground">Прогноз KP на 24ч</div>
          <div className="flex gap-1 overflow-x-auto pb-1">
            {data.forecast.slice(0, 8).map((f, i) => (
              <div key={i} className="flex flex-col items-center min-w-[40px]">
                <div 
                  className={`w-6 h-6 rounded text-xs flex items-center justify-center ${getKPColor(f.kp)}`}
                  style={{ opacity: 0.5 + f.kp / 18 }}
                >
                  {f.kp.toFixed(1)}
                </div>
                <div className="text-[10px] text-muted-foreground mt-1">
                  {new Date(f.time).getHours()}:00
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendation */}
        <div className={`rounded-lg p-3 ${data.isVisible ? 'bg-green-500/10 border border-green-500/30' : 'bg-slate-500/10 border border-slate-500/30'}`}>
          <p className="text-sm">{data.recommendation}</p>
        </div>

        {/* Tips */}
        <div className="text-xs text-muted-foreground space-y-1">
          <p>📸 Для съёмки сияния: ISO 1600-3200, f/2.8, 10-25 сек</p>
          <p>📍 Найдите место вдали от городского освещения</p>
        </div>
      </CardContent>
    </Card>
  );
}
