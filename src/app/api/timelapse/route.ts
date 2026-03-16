import { NextRequest, NextResponse } from 'next/server';

interface TimeLapseData {
  // Input parameters
  inputs: {
    clipDuration: number; // seconds of final video
    frameRate: number; // fps
    recordingDuration: number; // minutes to record
    interval: number; // seconds between shots
  };
  // Calculated results
  results: {
    totalFrames: number;
    shootingTime: number; // minutes
    memoryNeeded: number; // MB (estimated)
    batteryUsage: number; // percent (estimated)
  };
  // Presets
  presets: {
    name: string;
    interval: number;
    description: string;
    useCase: string;
  }[];
  // Interval recommendations
  intervalGuide: {
    subject: string;
    minInterval: number;
    maxInterval: number;
    recommended: number;
  }[];
  // Tips
  tips: string[];
}

// Calculate timelapse parameters
function calculateTimeLapse(
  clipDuration: number,
  frameRate: number,
  interval: number,
  recordingDuration?: number
): { totalFrames: number; shootingTime: number; memoryNeeded: number; batteryUsage: number } {
  const totalFrames = Math.ceil(clipDuration * frameRate);
  
  let shootingTime: number;
  if (recordingDuration) {
    shootingTime = recordingDuration;
  } else {
    shootingTime = (totalFrames - 1) * interval / 60; // minutes
  }
  
  // Memory estimation (assuming 20MB per RAW photo)
  const memoryNeeded = totalFrames * 20;
  
  // Battery estimation (assuming 0.5% per shot + base consumption)
  const batteryUsage = Math.min(100, totalFrames * 0.3 + shootingTime * 0.5);
  
  return {
    totalFrames,
    shootingTime: Math.round(shootingTime * 10) / 10,
    memoryNeeded: Math.round(memoryNeeded),
    batteryUsage: Math.round(batteryUsage)
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  const clipDuration = parseFloat(searchParams.get('duration') || '30');
  const frameRate = parseFloat(searchParams.get('fps') || '24');
  const interval = parseFloat(searchParams.get('interval') || '5');
  const recordingDuration = searchParams.get('recording') ? parseFloat(searchParams.get('recording')!) : undefined;

  const results = calculateTimeLapse(clipDuration, frameRate, interval, recordingDuration);

  const presets = [
    { name: 'Быстрые облака', interval: 1, description: 'Для быстро движущихся облаков', useCase: 'Облака в ветреную погоду' },
    { name: 'Медленные облака', interval: 3, description: 'Стандартная скорость облаков', useCase: 'Пейзаж с облаками' },
    { name: 'Закат/Рассвет', interval: 5, description: 'Смена цветов неба', useCase: 'Золотой час, сумерки' },
    { name: 'Звёзды', interval: 25, description: 'Вращение звёздного неба', useCase: 'Ночная съёмка' },
    { name: 'Млечный Путь', interval: 30, description: 'Движение Млечного Пути', useCase: 'Астрофотография' },
    { name: 'Солнечные затмения', interval: 60, description: 'Длительные события', useCase: 'Затмения, полная луна' },
    { name: 'Строительство', interval: 300, description: 'Долгосрочные проекты', useCase: 'Дневной таймлапс' },
    { name: 'Рост растений', interval: 1800, description: 'Очень медленные процессы', useCase: 'Расцветание, рост' },
  ];

  const intervalGuide = [
    { subject: 'Люди, транспорт', minInterval: 0.5, maxInterval: 2, recommended: 1 },
    { subject: 'Облака (ветрено)', minInterval: 1, maxInterval: 3, recommended: 2 },
    { subject: 'Облака (штиль)', minInterval: 5, maxInterval: 10, recommended: 5 },
    { subject: 'Закат/рассвет', minInterval: 3, maxInterval: 10, recommended: 5 },
    { subject: 'Тени', minInterval: 10, maxInterval: 30, recommended: 15 },
    { subject: 'Звёзды', minInterval: 20, maxInterval: 30, recommended: 25 },
    { subject: 'Луна', minInterval: 30, maxInterval: 60, recommended: 30 },
    { subject: 'Приливы', minInterval: 60, maxInterval: 300, recommended: 120 },
  ];

  const tips = [
    '📸 Используйте штатив для стабильности',
    '🔋 Отключите стабилизацию и Wi-Fi для экономии батареи',
    '💾 Снимайте в RAW для лучшей постобработки',
    '⚙️ Используйте ручной режим для постоянной экспозиции',
    '🌅 Для заката делайте брекетинг — освещение меняется быстро',
    '🌙 Для ночной съёмки используйте интервал минимум 25 сек',
    '📱 Нужен интервалометр или приложение для камеры'
  ];

  const data: TimeLapseData = {
    inputs: {
      clipDuration,
      frameRate,
      recordingDuration: recordingDuration || 0,
      interval
    },
    results,
    presets,
    intervalGuide,
    tips
  };

  return NextResponse.json(data);
}
