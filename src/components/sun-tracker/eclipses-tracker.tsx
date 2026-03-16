'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sun, Moon, Calendar, MapPin, Clock } from 'lucide-react';

interface EclipsesTrackerProps {
  data: {
    nextSolar: {
      date: string;
      type: 'total' | 'annular' | 'partial' | 'hybrid';
      visibility: string;
      magnitude: number;
      duration: string;
      visibleHere: boolean;
    } | null;
    nextLunar: {
      date: string;
      type: 'total' | 'partial' | 'penumbral';
      visibility: string;
      duration: string;
      visibleHere: boolean;
    } | null;
    upcomingEclipses: {
      date: string;
      type: string;
      kind: 'solar' | 'lunar';
      visibility: string;
    }[];
    recommendations: string[];
  } | null;
}

export function EclipsesTracker({ data }: EclipsesTrackerProps) {
  if (!data) return null;

  const getEclipseTypeLabel = (type: string, kind: string) => {
    const typeLabels: Record<string, string> = {
      total: 'Полное',
      partial: 'Частичное',
      annular: 'Кольцевое',
      hybrid: 'Гибридное',
      penumbral: 'Полутеневое'
    };
    return `${typeLabels[type] || type} ${kind === 'solar' ? 'солнечное' : 'лунное'}`;
  };

  return (
    <div className="space-y-4">
      {/* Next Solar Eclipse */}
      {data.nextSolar && (
        <Card className={`bg-gradient-to-br ${data.nextSolar.visibleHere ? 'from-amber-950/50 to-orange-950/30' : 'from-slate-900/50 to-slate-800/30'} border-amber-500/20`}>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Sun className="w-5 h-5 text-amber-400" />
              Солнечное затмение
              {data.nextSolar.visibleHere && (
                <Badge className="bg-green-500 text-white ml-auto">Видно у вас!</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">{data.nextSolar.date}</div>
                <div className="text-sm text-muted-foreground">
                  {getEclipseTypeLabel(data.nextSolar.type, 'solar')}
                </div>
              </div>
              {data.nextSolar.type === 'total' && (
                <div className="text-right">
                  <div className="text-lg font-bold text-amber-400">{data.nextSolar.duration}</div>
                  <div className="text-xs text-muted-foreground">фаза тотальности</div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-background/30 rounded-lg p-2">
                <div className="text-xs text-muted-foreground">Видно в регионах</div>
                <div className="text-sm">{data.nextSolar.visibility}</div>
              </div>
              <div className="bg-background/30 rounded-lg p-2">
                <div className="text-xs text-muted-foreground">Магнитуда</div>
                <div className="text-lg font-bold">{data.nextSolar.magnitude}</div>
              </div>
            </div>

            {/* Warning */}
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-2 text-sm">
              ⚠️ Для съёмки ОБЯЗАТЕЛЕН солнечный фильтр! Смотреть напрямую опасно для глаз!
            </div>
          </CardContent>
        </Card>
      )}

      {/* Next Lunar Eclipse */}
      {data.nextLunar && (
        <Card className={`bg-gradient-to-br ${data.nextLunar.visibleHere ? 'from-indigo-950/50 to-purple-950/30' : 'from-slate-900/50 to-slate-800/30'} border-indigo-500/20`}>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Moon className="w-5 h-5 text-indigo-400" />
              Лунное затмение
              {data.nextLunar.visibleHere && (
                <Badge className="bg-green-500 text-white ml-auto">Видно у вас!</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">{data.nextLunar.date}</div>
                <div className="text-sm text-muted-foreground">
                  {getEclipseTypeLabel(data.nextLunar.type, 'lunar')}
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-indigo-400">{data.nextLunar.duration}</div>
                <div className="text-xs text-muted-foreground">длительность</div>
              </div>
            </div>

            <div className="bg-background/30 rounded-lg p-2">
              <div className="text-xs text-muted-foreground">Видно в регионах</div>
              <div className="text-sm">{data.nextLunar.visibility}</div>
            </div>

            {/* Tips */}
            <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-lg p-2 text-sm">
              🌙 Лунные затмения безопасны для глаз. Отличная возможность для съёмки "красной луны"!
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Eclipses */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Предстоящие затмения
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-2">
          {data.upcomingEclipses.map((eclipse, i) => (
            <div 
              key={i}
              className={`rounded-lg p-2 flex items-center justify-between ${
                eclipse.kind === 'solar' ? 'bg-amber-500/10' : 'bg-indigo-500/10'
              }`}
            >
              <div className="flex items-center gap-2">
                {eclipse.kind === 'solar' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-400" />
                )}
                <div>
                  <div className="font-medium text-sm">{eclipse.date}</div>
                  <div className="text-xs text-muted-foreground">{eclipse.type}</div>
                </div>
              </div>
              <div className="text-xs text-muted-foreground text-right max-w-[120px] truncate">
                {eclipse.visibility}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Советы по съёмке
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-1">
          {data.recommendations.map((rec, i) => (
            <p key={i} className="text-sm text-muted-foreground">{rec}</p>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
