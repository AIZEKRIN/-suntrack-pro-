'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Cloud, 
  Droplets, 
  Wind, 
  Eye, 
  Sun, 
  Thermometer,
  CloudSun,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { 
  getWeatherInfo, 
  getWindDirection, 
  getUVIndexDescription, 
  getCloudCoverAdvice 
} from '@/lib/weather-utils';
import { ScrollArea } from '@/components/ui/scroll-area';

interface WeatherWidgetProps {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    cloud_cover: number;
    visibility: number;
    uv_index: number;
    is_day: number;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
    uv_index_max: number[];
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    cloud_cover: number[];
  };
}

export function WeatherWidget({ current, daily, hourly }: WeatherWidgetProps) {
  const weatherInfo = getWeatherInfo(current.weather_code, current.is_day === 1);
  const windDir = getWindDirection(current.wind_direction_10m);
  const uvInfo = getUVIndexDescription(current.uv_index);
  const cloudAdvice = getCloudCoverAdvice(current.cloud_cover);
  
  // Get next 12 hours forecast
  const now = new Date();
  const currentHour = now.getHours();
  const hourlyForecast = hourly.time
    .map((time, i) => ({
      time: new Date(time),
      temp: hourly.temperature_2m[i],
      weather: getWeatherInfo(hourly.weather_code[i], new Date(time).getHours() > 6 && new Date(time).getHours() < 20),
      cloud: hourly.cloud_cover[i]
    }))
    .filter(item => item.time >= now)
    .slice(0, 12);
    
  // Get 7 day forecast
  const dailyForecast = daily.time.map((time, i) => ({
    date: new Date(time),
    max: daily.temperature_2m_max[i],
    min: daily.temperature_2m_min[i],
    weather: getWeatherInfo(daily.weather_code[i], true),
    uv: daily.uv_index_max[i]
  }));

  return (
    <div className="space-y-4">
      {/* Current Weather */}
      <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <CloudSun className="w-5 h-5 text-sky-400" />
            Текущая погода
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-5xl">{weatherInfo.icon}</span>
              <div>
                <div className="text-4xl font-bold">{Math.round(current.temperature_2m)}°C</div>
                <div className="text-muted-foreground">{weatherInfo.description}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Ощущается как</div>
              <div className="text-xl font-semibold">{Math.round(current.temperature_2m)}°C</div>
            </div>
          </div>
          
          {/* Weather details grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2 bg-background/30 rounded-lg p-2">
              <Cloud className="w-4 h-4 text-gray-400" />
              <div>
                <div className="text-xs text-muted-foreground">Облачность</div>
                <div className="font-medium">{current.cloud_cover}%</div>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-background/30 rounded-lg p-2">
              <Droplets className="w-4 h-4 text-blue-400" />
              <div>
                <div className="text-xs text-muted-foreground">Влажность</div>
                <div className="font-medium">{current.relative_humidity_2m}%</div>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-background/30 rounded-lg p-2">
              <Wind className="w-4 h-4 text-teal-400" />
              <div>
                <div className="text-xs text-muted-foreground">Ветер</div>
                <div className="font-medium">{windDir} {current.wind_speed_10m} км/ч</div>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-background/30 rounded-lg p-2">
              <Eye className="w-4 h-4 text-purple-400" />
              <div>
                <div className="text-xs text-muted-foreground">Видимость</div>
                <div className="font-medium">{(current.visibility / 1000).toFixed(1)} км</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Photo Advice */}
      <Card className="bg-gradient-to-br from-emerald-950/50 to-teal-950/30 border-emerald-500/20">
        <CardContent className="pt-4">
          <div className="flex items-start gap-3">
            <Sun className="w-5 h-5 text-emerald-400 mt-0.5" />
            <div>
              <div className="font-medium text-emerald-400">Совет для съёмки</div>
              <div className="text-sm text-muted-foreground mt-1">{cloudAdvice.photoAdvice}</div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Badge variant="outline" className="border-emerald-500/50">
              {cloudAdvice.description}
            </Badge>
            <Badge className={`${uvInfo.color} bg-transparent border`}>
              UV: {uvInfo.level}
            </Badge>
          </div>
        </CardContent>
      </Card>
      
      {/* Hourly Forecast */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-orange-400" />
            Почасовой прогноз
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-4 pb-2">
              {hourlyForecast.map((hour, i) => (
                <div key={i} className="flex flex-col items-center gap-1 min-w-[50px]">
                  <span className="text-xs text-muted-foreground">
                    {hour.time.getHours()}:00
                  </span>
                  <span className="text-xl">{hour.weather.icon}</span>
                  <span className="text-sm font-medium">{Math.round(hour.temp)}°</span>
                  <span className="text-xs text-muted-foreground">
                    ☁️ {hour.cloud}%
                  </span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
      
      {/* 7 Day Forecast */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm">Прогноз на неделю</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-2">
          {dailyForecast.slice(0, 7).map((day, i) => (
            <div key={i} className="flex items-center justify-between py-1.5 border-b border-slate-700/50 last:border-0">
              <div className="flex items-center gap-2 w-24">
                <span className="text-xl">{day.weather.icon}</span>
                <span className="text-sm">
                  {i === 0 ? 'Сегодня' : day.date.toLocaleDateString('ru-RU', { weekday: 'short' })}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-red-400">
                  <ArrowUp className="w-3 h-3" />
                  <span className="text-sm">{Math.round(day.max)}°</span>
                </div>
                <div className="flex items-center gap-1 text-blue-400">
                  <ArrowDown className="w-3 h-3" />
                  <span className="text-sm">{Math.round(day.min)}°</span>
                </div>
                <Badge variant="outline" className="text-xs">
                  UV {day.uv}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
