'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Video, Clock, HardDrive, Battery, ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';

interface TimeLapseCalculatorProps {
  data: {
    inputs: {
      clipDuration: number;
      frameRate: number;
      recordingDuration: number;
      interval: number;
    };
    results: {
      totalFrames: number;
      shootingTime: number;
      memoryNeeded: number;
      batteryUsage: number;
    };
    presets: {
      name: string;
      interval: number;
      description: string;
      useCase: string;
    }[];
    intervalGuide: {
      subject: string;
      minInterval: number;
      maxInterval: number;
      recommended: number;
    }[];
    tips: string[];
  } | null;
  onCalculate: (params: { duration: number; fps: number; interval: number }) => void;
}

export function TimeLapseCalculator({ data, onCalculate }: TimeLapseCalculatorProps) {
  const [duration, setDuration] = useState(30);
  const [fps, setFps] = useState(24);
  const [interval, setInterval] = useState(5);
  const [showPresets, setShowPresets] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const handleCalculate = () => {
    onCalculate({ duration, fps, interval });
  };

  const applyPreset = (presetInterval: number) => {
    setInterval(presetInterval);
    onCalculate({ duration, fps, interval: presetInterval });
  };

  return (
    <div className="space-y-4">
      {/* Input Parameters */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Video className="w-4 h-4 text-purple-400" />
            Параметры таймлапса
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">Длительность (сек)</Label>
              <Input
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 30)}
                className="h-8"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Кадров/сек</Label>
              <Select value={fps.toString()} onValueChange={(v) => setFps(parseInt(v))}>
                <SelectTrigger className="h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24">24 fps</SelectItem>
                  <SelectItem value="25">25 fps</SelectItem>
                  <SelectItem value="30">30 fps</SelectItem>
                  <SelectItem value="60">60 fps</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Интервал (сек)</Label>
              <Input
                type="number"
                value={interval}
                onChange={(e) => setInterval(parseInt(e.target.value) || 5)}
                className="h-8"
              />
            </div>
          </div>
          <Button onClick={handleCalculate} className="w-full">
            <Lightbulb className="w-4 h-4 mr-2" />
            Рассчитать
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {data && (
        <Card className="bg-purple-950/30 border-purple-500/20">
          <CardContent className="pt-4">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="bg-background/30 rounded-lg p-3 text-center">
                <div className="flex items-center justify-center gap-1 text-muted-foreground">
                  <Video className="w-4 h-4" />
                  <span className="text-xs">Кадров</span>
                </div>
                <div className="text-2xl font-bold">{data.results.totalFrames}</div>
              </div>
              <div className="bg-background/30 rounded-lg p-3 text-center">
                <div className="flex items-center justify-center gap-1 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs">Время съёмки</span>
                </div>
                <div className="text-2xl font-bold">{data.results.shootingTime} мин</div>
              </div>
              <div className="bg-background/30 rounded-lg p-3 text-center">
                <div className="flex items-center justify-center gap-1 text-muted-foreground">
                  <HardDrive className="w-4 h-4" />
                  <span className="text-xs">Память</span>
                </div>
                <div className="text-2xl font-bold">{data.results.memoryNeeded} МБ</div>
                <div className="text-xs text-muted-foreground">~{(data.results.memoryNeeded / 1024).toFixed(1)} ГБ</div>
              </div>
              <div className="bg-background/30 rounded-lg p-3 text-center">
                <div className="flex items-center justify-center gap-1 text-muted-foreground">
                  <Battery className="w-4 h-4" />
                  <span className="text-xs">Батарея</span>
                </div>
                <div className="text-2xl font-bold">{data.results.batteryUsage}%</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Presets */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Готовые пресеты</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setShowPresets(!showPresets)}>
              {showPresets ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </CardHeader>
        {showPresets && (
          <CardContent className="pt-0 space-y-2">
            {data?.presets.map((preset) => (
              <div 
                key={preset.name}
                className="bg-background/30 rounded-lg p-2 flex items-center justify-between cursor-pointer hover:bg-background/50"
                onClick={() => applyPreset(preset.interval)}
              >
                <div>
                  <div className="font-medium text-sm">{preset.name}</div>
                  <div className="text-xs text-muted-foreground">{preset.description}</div>
                  <div className="text-xs text-purple-400">{preset.useCase}</div>
                </div>
                <Badge variant="outline">{preset.interval} сек</Badge>
              </div>
            ))}
          </CardContent>
        )}
      </Card>

      {/* Interval Guide */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader className="py-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Рекомендации по интервалу</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setShowGuide(!showGuide)}>
              {showGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </CardHeader>
        {showGuide && data && (
          <CardContent className="pt-0 space-y-1">
            {data.intervalGuide.map((guide) => (
              <div key={guide.subject} className="flex items-center justify-between bg-background/20 rounded p-2">
                <span className="text-sm">{guide.subject}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {guide.minInterval}-{guide.maxInterval} сек
                  </span>
                  <Badge className="bg-purple-500/20 text-purple-300">{guide.recommended} сек</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        )}
      </Card>

      {/* Tips */}
      {data && (
        <Card className="bg-slate-900/50 border-slate-700">
          <CardContent className="pt-4 space-y-1">
            {data.tips.map((tip, i) => (
              <p key={i} className="text-sm text-muted-foreground">{tip}</p>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
