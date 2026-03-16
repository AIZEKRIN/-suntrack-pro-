'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Compass, Sun, Moon, Timer } from 'lucide-react';

interface ShadowCalculatorProps {
  data: {
    sunAltitude: number;
    sunAzimuth: number;
    shadowRatio: number;
    shadowDirection: number;
    shadowDirectionName: string;
    shadowLength: number;
    hourlyForecast: {
      time: string;
      altitude: number;
      azimuth: number;
      shadowRatio: number;
      shadowDirection: number;
    }[];
    goldenHourShadow: {
      morning: string;
      evening: string;
    };
    recommendations: string[];
  } | null;
  objectHeight: number;
}

export function ShadowCalculator({ data, objectHeight }: ShadowCalculatorProps) {
  if (!data) return null;

  const actualShadowLength = data.shadowRatio * objectHeight;

  return (
    <Card className="bg-gradient-to-br from-amber-950/30 to-orange-950/20 border-amber-500/20">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Timer className="w-5 h-5 text-amber-400" />
          Калькулятор теней
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.sunAltitude > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-amber-400">
                  {data.shadowRatio === Infinity ? '∞' : data.shadowRatio.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">Коэффициент тени</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-orange-400">
                  {actualShadowLength === Infinity ? '∞' : actualShadowLength.toFixed(2)}м
                </div>
                <div className="text-sm text-muted-foreground">Длина тени ({objectHeight}м объект)</div>
              </div>
            </div>

            <div className="bg-background/30 rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-blue-400" />
                <span>Направление тени</span>
              </div>
              <div className="text-right">
                <div className="font-bold text-lg">{data.shadowDirectionName}</div>
                <div className="text-xs text-muted-foreground">{data.shadowDirection}°</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-background/30 rounded-lg p-2 text-center">
                <div className="text-xs text-muted-foreground">Высота солнца</div>
                <div className="font-bold">{data.sunAltitude}°</div>
              </div>
              <div className="bg-background/30 rounded-lg p-2 text-center">
                <div className="text-xs text-muted-foreground">Азимут солнца</div>
                <div className="font-bold">{data.sunAzimuth}°</div>
              </div>
            </div>

            {/* Visual Compass */}
            <div className="relative w-48 h-48 mx-auto">
              <div className="absolute inset-0 rounded-full border-2 border-amber-500/30" />
              <div className="absolute top-2 left-1/2 -translate-x-1/2 text-sm font-bold">С</div>
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-sm font-bold">Ю</div>
              <div className="absolute left-2 top-1/2 -translate-y-1/2 text-sm font-bold">З</div>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 text-sm font-bold">В</div>
              
              <div 
                className="absolute w-6 h-6 bg-yellow-400 rounded-full shadow-lg shadow-yellow-400/50"
                style={{
                  left: '50%',
                  top: '50%',
                  transform: `translate(-50%, -50%) rotate(${data.sunAzimuth - 90}deg) translateX(60px)`
                }}
              >
                <Sun className="w-6 h-6 text-yellow-600" />
              </div>
              
              <div 
                className="absolute w-8 h-1 bg-gray-600 rounded"
                style={{
                  left: '50%',
                  top: '50%',
                  transform: `translate(-50%, -50%) rotate(${data.shadowDirection}deg) translateX(40px)`,
                  boxShadow: '2px 0 4px rgba(0,0,0,0.5)'
                }}
              />
              
              <div className="absolute left-1/2 top-1/2 w-2 h-2 -translate-x-1/2 -translate-y-1/2 bg-gray-400 rounded-full" />
            </div>

            {/* Hourly Forecast */}
            <div className="space-y-2">
              <div className="text-sm font-medium">Прогноз теней</div>
              <div className="flex gap-1 overflow-x-auto pb-1">
                {data.hourlyForecast.filter(h => h.altitude > 0).map((hour) => (
                  <div key={hour.time} className="flex flex-col items-center min-w-[50px] bg-background/30 rounded p-1">
                    <div className="text-xs text-muted-foreground">{hour.time}</div>
                    <div className="text-sm font-medium">{hour.shadowRatio}</div>
                    <div className="text-[10px] text-muted-foreground">{hour.altitude}°</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-2">
                <div className="text-xs text-muted-foreground">🌅 Утро</div>
                <div className="font-medium">{data.goldenHourShadow.morning}</div>
              </div>
              <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-2">
                <div className="text-xs text-muted-foreground">🌇 Вечер</div>
                <div className="font-medium">{data.goldenHourShadow.evening}</div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Moon className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Солнце за горизонтом</p>
            <p className="text-sm">Тени не видны до рассвета</p>
          </div>
        )}

        <div className="space-y-1">
          {data.recommendations.map((rec, i) => (
            <p key={i} className="text-sm text-muted-foreground">{rec}</p>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
