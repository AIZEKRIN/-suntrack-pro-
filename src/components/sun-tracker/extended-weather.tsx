'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Droplets, Wind, Eye, Thermometer, AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface ExtendedWeatherProps {
  data: {
    dewPoint: number;
    dewPointDescription: string;
    lensRisk: 'low' | 'medium' | 'high';
    lensRiskDescription: string;
    aqi: number;
    aqiCategory: string;
    aqiDescription: string;
    humidityComfort: string;
    visibilityImpact: string;
    recommendations: string[];
  } | null;
  loading: boolean;
}

export function ExtendedWeather({ data, loading }: ExtendedWeatherProps) {
  if (loading) {
    return (
      <Card className="bg-slate-900/50 border-slate-700">
        <CardContent className="pt-4">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-slate-700 rounded w-3/4" />
            <div className="h-4 bg-slate-700 rounded w-1/2" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'text-red-400 bg-red-500/10 border-red-500/30';
      case 'medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
      default: return 'text-green-400 bg-green-500/10 border-green-500/30';
    }
  };

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return 'text-green-400';
    if (aqi <= 100) return 'text-yellow-400';
    if (aqi <= 150) return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-3">
      {/* Lens Condensation Warning */}
      {data.lensRisk !== 'low' && (
        <Alert className={`${getRiskColor(data.lensRisk)} border`}>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{data.lensRiskDescription}</AlertDescription>
        </Alert>
      )}

      {/* Dew Point Card */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Droplets className="w-4 h-4 text-blue-400" />
            Точка росы
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl font-bold">{data.dewPoint}°C</span>
            <Badge variant="outline">{data.dewPointDescription}</Badge>
          </div>
          <div className="text-xs text-muted-foreground">
            При температуре ниже точки росы образуется конденсат
          </div>
          {data.lensRisk === 'low' && (
            <div className="flex items-center gap-2 mt-2 text-green-400">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">Безопасно для съёмки</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Air Quality */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Wind className="w-4 h-4 text-teal-400" />
            Качество воздуха
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-2xl font-bold ${getAQIColor(data.aqi)}`}>
              {data.aqi}
            </span>
            <Badge variant="outline">{data.aqiCategory}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">{data.aqiDescription}</p>
        </CardContent>
      </Card>

      {/* Visibility & Humidity */}
      <div className="grid grid-cols-2 gap-2">
        <Card className="bg-slate-900/50 border-slate-700">
          <CardContent className="pt-3">
            <div className="flex items-center gap-2 mb-1">
              <Eye className="w-4 h-4 text-purple-400" />
              <span className="text-xs text-muted-foreground">Видимость</span>
            </div>
            <p className="text-sm">{data.visibilityImpact}</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/50 border-slate-700">
          <CardContent className="pt-3">
            <div className="flex items-center gap-2 mb-1">
              <Thermometer className="w-4 h-4 text-orange-400" />
              <span className="text-xs text-muted-foreground">Комфорт</span>
            </div>
            <p className="text-sm">{data.humidityComfort}</p>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      {data.recommendations.length > 0 && (
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader className="py-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-400" />
              Советы для съёмки
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-1">
            {data.recommendations.map((rec, i) => (
              <div key={i} className="text-sm text-muted-foreground">
                {rec}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
