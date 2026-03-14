import { NextRequest, NextResponse } from 'next/server';

interface AuroraData {
  kpIndex: number;
  kpLevel: string;
  probability: number;
  visibility: {
    low: number; // latitude boundary for low activity
    high: number; // latitude boundary for high activity
  };
  forecast: {
    time: string;
    kp: number;
  }[];
  recommendation: string;
  isVisible: boolean;
  bestViewingTime: string;
  activity: 'low' | 'moderate' | 'high' | 'extreme';
}

// Simulated KP index based on time (in real app, would fetch from NOAA)
function getSimulatedKPIndex(): number {
  // KP index ranges from 0 to 9
  // Simulate some variation based on current hour
  const hour = new Date().getUTCHours();
  const base = 2 + Math.sin(hour / 24 * Math.PI * 2) * 1.5;
  const noise = (Math.random() - 0.5) * 1;
  return Math.max(0, Math.min(9, base + noise));
}

// Generate forecast for next 24 hours
function generateForecast(): { time: string; kp: number }[] {
  const forecast = [];
  const now = new Date();
  
  for (let i = 0; i < 24; i += 3) {
    const time = new Date(now.getTime() + i * 60 * 60 * 1000);
    const kp = Math.max(0, Math.min(9, 2 + Math.sin(i / 24 * Math.PI * 2) * 2 + (Math.random() - 0.5) * 1.5));
    forecast.push({
      time: time.toISOString(),
      kp: Math.round(kp * 10) / 10
    });
  }
  
  return forecast;
}

// Get activity level
function getActivityLevel(kp: number): 'low' | 'moderate' | 'high' | 'extreme' {
  if (kp < 3) return 'low';
  if (kp < 5) return 'moderate';
  if (kp < 7) return 'high';
  return 'extreme';
}

// Get KP level description
function getKPLevel(kp: number): string {
  if (kp < 2) return 'Минимальная активность';
  if (kp < 3) return 'Низкая активность';
  if (kp < 4) return 'Умеренная активность';
  if (kp < 5) return 'Активный';
  if (kp < 6) return 'Малый шторм';
  if (kp < 7) return 'Большой шторм';
  if (kp < 8) return 'Сильный шторм';
  if (kp < 9) return 'Очень сильный шторм';
  return 'Экстремальный шторм';
}

// Calculate visibility boundaries
function getVisibilityBoundaries(kp: number): { low: number; high: number } {
  // Aurora oval expands equatorward with higher KP
  // Approximate formula: visible at latitudes above (67 - KP * 3)
  return {
    low: Math.round((67 - kp * 3) * 10) / 10,
    high: Math.round((67 - kp * 4) * 10) / 10
  };
}

// Check if visible at given latitude
function isAuroraVisible(kp: number, latitude: number): boolean {
  const boundary = 67 - kp * 3;
  return Math.abs(latitude) > boundary;
}

// Get recommendation
function getRecommendation(kp: number, latitude: number): string {
  if (!isAuroraVisible(kp, latitude)) {
    return `❌ Для вашей широты (${Math.abs(latitude).toFixed(1)}°) северное сияние не видно. KP должен быть выше ${Math.ceil((67 - Math.abs(latitude)) / 3)}.`;
  }
  
  const activity = getActivityLevel(kp);
  
  switch (activity) {
    case 'low':
      return '🌟 Слабое сияние. Может быть видно на длинных выдержках.';
    case 'moderate':
      return '✨ Хорошая активность! Есть шанс увидеть сияние.';
    case 'high':
      return '🎆 Отличные условия! Сияние должно быть хорошо видно!';
    case 'extreme':
      return '🔥 Экстремальная активность! Невообразимое зрелище! Выходите снимать!';
    default:
      return '';
  }
}

// Best viewing time (usually around midnight local time)
function getBestViewingTime(): string {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(23, 0, 0, 0);
  
  if (now.getHours() > 12) {
    return `Сегодня ~23:00-02:00`;
  } else {
    return `Сегодня вечером ~23:00-02:00`;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get('lat') || '55.7558');

  const kp = getSimulatedKPIndex();
  const forecast = generateForecast();
  const visibility = getVisibilityBoundaries(kp);
  const activity = getActivityLevel(kp);
  const recommendation = getRecommendation(kp, lat);
  const isVisible = isAuroraVisible(kp, lat);
  const bestTime = getBestViewingTime();

  // Probability of visible aurora (simplified)
  const probability = isVisible ? Math.min(100, Math.round(kp * 15 - Math.abs(lat - 60) * 2)) : 0;

  const data: AuroraData = {
    kpIndex: Math.round(kp * 10) / 10,
    kpLevel: getKPLevel(kp),
    probability,
    visibility,
    forecast,
    recommendation,
    isVisible,
    bestViewingTime: bestTime,
    activity
  };

  return NextResponse.json(data);
}
