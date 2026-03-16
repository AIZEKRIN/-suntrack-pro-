'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sun, Moon, Sunrise, Sunset } from 'lucide-react';

interface PhotoHoursProps {
  sunrise: string;
  sunset: string;
  currentTime: Date;
}

// Parse time string (HH:MM or ISO) to minutes from midnight
function parseTimeToMinutes(timeStr: string): number {
  // If ISO format, extract time
  if (timeStr.includes('T')) {
    const date = new Date(timeStr);
    return date.getHours() * 60 + date.getMinutes();
  }
  
  // If HH:MM format
  const parts = timeStr.split(':');
  return parseInt(parts[0]) * 60 + parseInt(parts[1]);
}

// Format minutes to HH:MM
function formatMinutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = Math.round(minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function PhotoHours({
  sunrise,
  sunset,
  currentTime
}: PhotoHoursProps) {
  const currentTotal = currentTime.getHours() * 60 + currentTime.getMinutes();
  
  // Calculate photo hours based on sunrise/sunset
  const photoHours = useMemo(() => {
    const sunriseMin = parseTimeToMinutes(sunrise);
    const sunsetMin = parseTimeToMinutes(sunset);
    
    // Golden hour morning: from sunrise to ~1 hour after
    const goldenMorningStart = sunriseMin;
    const goldenMorningEnd = sunriseMin + 60;
    
    // Golden hour evening: from ~1 hour before sunset to sunset
    const goldenEveningStart = sunsetMin - 60;
    const goldenEveningEnd = sunsetMin;
    
    // Blue hour morning: from ~30 min before sunrise to sunrise
    const blueMorningStart = sunriseMin - 30;
    const blueMorningEnd = sunriseMin;
    
    // Blue hour evening: from sunset to ~30 min after
    const blueEveningStart = sunsetMin;
    const blueEveningEnd = sunsetMin + 30;
    
    // Solar noon (midpoint between sunrise and sunset)
    const solarNoonMin = Math.round((sunriseMin + sunsetMin) / 2);
    
    return {
      sunrise: formatMinutesToTime(sunriseMin),
      sunset: formatMinutesToTime(sunsetMin),
      solarNoon: formatMinutesToTime(solarNoonMin),
      goldenHourMorning: {
        start: formatMinutesToTime(goldenMorningStart),
        end: formatMinutesToTime(goldenMorningEnd)
      },
      goldenHourEvening: {
        start: formatMinutesToTime(goldenEveningStart),
        end: formatMinutesToTime(goldenEveningEnd)
      },
      blueHourMorning: {
        start: formatMinutesToTime(blueMorningStart),
        end: formatMinutesToTime(blueMorningEnd)
      },
      blueHourEvening: {
        start: formatMinutesToTime(blueEveningStart),
        end: formatMinutesToTime(blueEveningEnd)
      }
    };
  }, [sunrise, sunset]);
  
  const isActive = (start: string, end: string): boolean => {
    const startMin = parseTimeToMinutes(start);
    const endMin = parseTimeToMinutes(end);
    return currentTotal >= startMin && currentTotal <= endMin;
  };
  
  const getNextEvent = (): { name: string; time: string; type: 'golden' | 'blue' | 'sunrise' | 'sunset' } | null => {
    const events = [
      { name: 'Синий час (утро)', time: photoHours.blueHourMorning.start, type: 'blue' as const },
      { name: 'Восход', time: photoHours.sunrise, type: 'sunrise' as const },
      { name: 'Золотой час (утро)', time: photoHours.goldenHourMorning.start, type: 'golden' as const },
      { name: 'Золотой час (вечер)', time: photoHours.goldenHourEvening.start, type: 'golden' as const },
      { name: 'Закат', time: photoHours.sunset, type: 'sunset' as const },
      { name: 'Синий час (вечер)', time: photoHours.blueHourEvening.start, type: 'blue' as const }
    ].sort((a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time));
    
    for (const event of events) {
      if (parseTimeToMinutes(event.time) > currentTotal) {
        return event;
      }
    }
    
    // Return first event of next day
    return events[0];
  };
  
  const nextEvent = getNextEvent();
  
  return (
    <Card className="bg-gradient-to-br from-orange-950/50 to-amber-950/30 border-amber-500/20">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Sun className="w-5 h-5 text-amber-400" />
          Фото-часы
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Next event */}
        {nextEvent && (
          <div className="bg-background/50 rounded-lg p-3 border border-amber-500/20">
            <div className="text-xs text-muted-foreground">Следующее событие</div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-amber-400">{nextEvent.name}</span>
              <Badge variant="outline" className="border-amber-500/50 text-amber-400">
                {nextEvent.time}
              </Badge>
            </div>
          </div>
        )}
        
        {/* Sunrise/Sunset */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-background/30 rounded-lg p-2">
            <div className="flex items-center gap-2 text-sm">
              <Sunrise className="w-4 h-4 text-orange-400" />
              <span className="text-muted-foreground">Восход</span>
            </div>
            <div className="text-lg font-bold text-orange-400">{photoHours.sunrise}</div>
          </div>
          <div className="bg-background/30 rounded-lg p-2">
            <div className="flex items-center gap-2 text-sm">
              <Sunset className="w-4 h-4 text-red-400" />
              <span className="text-muted-foreground">Закат</span>
            </div>
            <div className="text-lg font-bold text-red-400">{photoHours.sunset}</div>
          </div>
        </div>
        
        {/* Solar Noon */}
        <div className="bg-background/30 rounded-lg p-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <Sun className="w-4 h-4 text-yellow-400" />
              <span className="text-muted-foreground">Солнечный полдень</span>
            </div>
            <span className="font-bold text-yellow-400">{photoHours.solarNoon}</span>
          </div>
        </div>
        
        {/* Golden Hours */}
        <div className="space-y-2">
          <div className="text-sm text-muted-foreground">Золотой час</div>
          <div className="grid grid-cols-2 gap-2">
            <div className={`rounded-lg p-2 ${isActive(photoHours.goldenHourMorning.start, photoHours.goldenHourMorning.end) ? 'bg-amber-500/20 border border-amber-400' : 'bg-background/30'}`}>
              <div className="text-xs text-muted-foreground">Утро</div>
              <div className="text-sm font-medium text-amber-400">
                {photoHours.goldenHourMorning.start} - {photoHours.goldenHourMorning.end}
              </div>
              {isActive(photoHours.goldenHourMorning.start, photoHours.goldenHourMorning.end) && (
                <Badge className="mt-1 bg-amber-500 text-black text-xs">Сейчас!</Badge>
              )}
            </div>
            <div className={`rounded-lg p-2 ${isActive(photoHours.goldenHourEvening.start, photoHours.goldenHourEvening.end) ? 'bg-amber-500/20 border border-amber-400' : 'bg-background/30'}`}>
              <div className="text-xs text-muted-foreground">Вечер</div>
              <div className="text-sm font-medium text-amber-400">
                {photoHours.goldenHourEvening.start} - {photoHours.goldenHourEvening.end}
              </div>
              {isActive(photoHours.goldenHourEvening.start, photoHours.goldenHourEvening.end) && (
                <Badge className="mt-1 bg-amber-500 text-black text-xs">Сейчас!</Badge>
              )}
            </div>
          </div>
        </div>
        
        {/* Blue Hours */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Moon className="w-4 h-4 text-blue-400" />
            Синий час
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className={`rounded-lg p-2 ${isActive(photoHours.blueHourMorning.start, photoHours.blueHourMorning.end) ? 'bg-blue-500/20 border border-blue-400' : 'bg-background/30'}`}>
              <div className="text-xs text-muted-foreground">Утро</div>
              <div className="text-sm font-medium text-blue-400">
                {photoHours.blueHourMorning.start} - {photoHours.blueHourMorning.end}
              </div>
              {isActive(photoHours.blueHourMorning.start, photoHours.blueHourMorning.end) && (
                <Badge className="mt-1 bg-blue-500 text-white text-xs">Сейчас!</Badge>
              )}
            </div>
            <div className={`rounded-lg p-2 ${isActive(photoHours.blueHourEvening.start, photoHours.blueHourEvening.end) ? 'bg-blue-500/20 border border-blue-400' : 'bg-background/30'}`}>
              <div className="text-xs text-muted-foreground">Вечер</div>
              <div className="text-sm font-medium text-blue-400">
                {photoHours.blueHourEvening.start} - {photoHours.blueHourEvening.end}
              </div>
              {isActive(photoHours.blueHourEvening.start, photoHours.blueHourEvening.end) && (
                <Badge className="mt-1 bg-blue-500 text-white text-xs">Сейчас!</Badge>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
