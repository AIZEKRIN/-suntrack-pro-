'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Moon, Sunrise, Sunset, Calendar, Sparkles } from 'lucide-react';

interface MoonTrackerProps {
  moonData: {
    phase: number;
    phaseName: string;
    illumination: number;
    age: number;
    distance: number;
    moonrise: string;
    moonset: string;
    nextNewMoon: string;
    nextFullMoon: string;
    zodiac: string;
    emoji: string;
    isGoodForNightPhotography: boolean;
  };
}

export function MoonTracker({ moonData }: MoonTrackerProps) {
  const {
    phase,
    phaseName,
    illumination,
    age,
    distance,
    moonrise,
    moonset,
    nextNewMoon,
    nextFullMoon,
    zodiac,
    emoji,
    isGoodForNightPhotography
  } = moonData;

  // Calculate moon visual rotation for display
  const rotation = phase <= 0.5 ? phase * 180 : (1 - phase) * 180;
  const isWaxing = phase <= 0.5;

  return (
    <Card className="bg-gradient-to-br from-indigo-950/50 to-purple-950/30 border-indigo-500/20">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Moon className="w-5 h-5 text-indigo-400" />
          Лунный трекер
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Moon Visual */}
        <div className="flex items-center justify-center py-4">
          <div className="relative w-24 h-24">
            {/* Moon glow */}
            <div 
              className="absolute inset-0 rounded-full blur-xl opacity-30"
              style={{
                background: illumination > 50 
                  ? 'radial-gradient(circle, rgba(255,255,200,0.8) 0%, transparent 70%)'
                  : 'radial-gradient(circle, rgba(100,100,150,0.5) 0%, transparent 70%)'
              }}
            />
            {/* Moon surface */}
            <div className="relative w-full h-full rounded-full bg-gradient-to-br from-gray-200 to-gray-400 overflow-hidden shadow-lg">
              {/* Shadow overlay */}
              <div 
                className="absolute inset-0"
                style={{
                  background: isWaxing
                    ? `linear-gradient(90deg, rgba(0,0,0,0.8) ${100 - illumination}%, transparent ${illumination}%)`
                    : `linear-gradient(90deg, transparent ${illumination}%, rgba(0,0,0,0.8) ${100 - illumination}%)`
                }}
              />
              {/* Moon craters (decorative) */}
              <div className="absolute w-3 h-3 bg-gray-300/30 rounded-full top-4 left-6" />
              <div className="absolute w-2 h-2 bg-gray-300/20 rounded-full top-8 right-4" />
              <div className="absolute w-4 h-4 bg-gray-300/25 rounded-full bottom-4 left-4" />
            </div>
          </div>
        </div>

        {/* Phase info */}
        <div className="text-center">
          <div className="text-3xl mb-1">{emoji}</div>
          <div className="text-lg font-semibold">{phaseName}</div>
          <div className="text-sm text-muted-foreground">
            Освещённость: {illumination}% • Возраст: {age} дней
          </div>
          <Badge variant="outline" className="mt-2">
            {zodiac}
          </Badge>
        </div>

        {/* Night photography indicator */}
        {isGoodForNightPhotography && (
          <div className="bg-indigo-500/20 rounded-lg p-3 border border-indigo-400/30">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-medium text-indigo-300">
                Отличное время для ночной съёмки!
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Тёмное небо без мешающего света луны
            </p>
          </div>
        )}

        {/* Moonrise/set */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-background/30 rounded-lg p-2">
            <div className="flex items-center gap-2 text-sm">
              <Sunrise className="w-4 h-4 text-indigo-400" />
              <span className="text-muted-foreground">Восход</span>
            </div>
            <div className="text-lg font-bold text-indigo-300">{moonrise}</div>
          </div>
          <div className="bg-background/30 rounded-lg p-2">
            <div className="flex items-center gap-2 text-sm">
              <Sunset className="w-4 h-4 text-purple-400" />
              <span className="text-muted-foreground">Заход</span>
            </div>
            <div className="text-lg font-bold text-purple-300">{moonset}</div>
          </div>
        </div>

        {/* Distance */}
        <div className="bg-background/30 rounded-lg p-2 text-center">
          <span className="text-sm text-muted-foreground">Расстояние до Земли: </span>
          <span className="font-medium">{distance.toLocaleString()} км</span>
        </div>

        {/* Next events */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            Предстоящие события
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-background/30 rounded-lg p-2 text-center">
              <div className="text-xs text-muted-foreground">🌑 Новолуние</div>
              <div className="font-medium">{nextNewMoon}</div>
            </div>
            <div className="bg-background/30 rounded-lg p-2 text-center">
              <div className="text-xs text-muted-foreground">🌕 Полнолуние</div>
              <div className="font-medium">{nextFullMoon}</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
