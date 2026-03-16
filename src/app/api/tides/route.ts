import { NextRequest, NextResponse } from 'next/server';

interface TideData {
  current: {
    type: 'high' | 'low' | 'rising' | 'falling';
    height: number; // meters
    time: string;
  };
  nextTide: {
    type: 'high' | 'low';
    time: string;
    height: number;
    timeUntil: string;
  };
  todayTides: {
    time: string;
    type: 'high' | 'low';
    height: number;
  }[];
  tomorrowTides: {
    time: string;
    type: 'high' | 'low';
    height: number;
  }[];
  recommendations: string[];
  beachConditions: {
    sandExposed: boolean;
    goodForReflection: boolean;
    safeForWalking: boolean;
  };
}

// Simplified tide calculation using harmonic approximation
// In real app, would use NOAA or local tide data
function calculateTides(lat: number, _lon: number, date: Date): { time: string; type: 'high' | 'low'; height: number }[] {
  // Semi-diurnal tides (2 high, 2 low per day)
  // Time of high tide advances ~50 minutes each day
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  
  // Base time for first high tide (simplified)
  const baseHour = (dayOfYear * 0.8) % 12; // Advances each day
  
  // Tidal range depends on latitude and lunar phase
  const baseRange = Math.abs(lat) < 45 ? 1.5 : Math.abs(lat) < 60 ? 2.0 : 3.0;
  const tidalRange = baseRange + Math.sin(dayOfYear / 14 * Math.PI) * 0.5; // Spring/neap variation
  
  const tides = [];
  
  // High tides
  tides.push({
    time: formatTime(baseHour),
    type: 'high' as const,
    height: tidalRange
  });
  tides.push({
    time: formatTime(baseHour + 12.4),
    type: 'high' as const,
    height: tidalRange * 0.95
  });
  
  // Low tides (between highs)
  tides.push({
    time: formatTime(baseHour + 6.2),
    type: 'low' as const,
    height: 0.2
  });
  tides.push({
    time: formatTime(baseHour + 18.6),
    type: 'low' as const,
    height: 0.3
  });
  
  // Sort by time
  tides.sort((a, b) => parseTime(a.time) - parseTime(b.time));
  
  return tides;
}

function formatTime(hours: number): string {
  const h = Math.floor(hours) % 24;
  const m = Math.round((hours % 1) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function parseTime(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h + m / 60;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get('lat') || '55.7558');
  const lon = parseFloat(searchParams.get('lon') || '37.6173');

  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;
  
  const todayTides = calculateTides(lat, lon, now);
  
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowTides = calculateTides(lat, lon, tomorrow).slice(0, 2);
  
  // Find current and next tide
  let currentType: 'high' | 'low' | 'rising' | 'falling' = 'rising';
  let currentHeight = 0.5;
  
  for (let i = 0; i < todayTides.length; i++) {
    const tideTime = parseTime(todayTides[i].time);
    if (i === todayTides.length - 1 || currentHour < tideTime) {
      const prevTide = i > 0 ? todayTides[i - 1] : todayTides[todayTides.length - 1];
      const nextTide = todayTides[i];
      
      // Interpolate current height
      const prevTime = parseTime(prevTide.time);
      const nextTime = parseTime(nextTide.time);
      const progress = (currentHour - prevTime) / (nextTime - prevTime);
      currentHeight = prevTide.height + (nextTide.height - prevTide.height) * progress;
      currentType = nextTide.type === 'high' ? 'rising' : 'falling';
      break;
    }
  }
  
  // Find next tide
  let nextTide = todayTides[0];
  for (const tide of todayTides) {
    if (parseTime(tide.time) > currentHour) {
      nextTide = tide;
      break;
    }
  }
  
  // Time until next tide
  const timeUntil = parseTime(nextTide.time) - currentHour;
  const timeUntilStr = timeUntil < 1 
    ? `${Math.round(timeUntil * 60)} мин`
    : `${Math.floor(timeUntil)} ч ${Math.round((timeUntil % 1) * 60)} мин`;
  
  // Beach conditions
  const sandExposed = currentHeight < 0.5;
  const goodForReflection = currentHeight > 1.0 && currentHeight < 2.0;
  const safeForWalking = currentHeight < 1.5;
  
  // Recommendations
  const recommendations = [];
  
  if (sandExposed) {
    recommendations.push('🏖️ Песок обнажён — хорошо для пляжных снимков и поиска ракушек');
  }
  
  if (goodForReflection) {
    recommendations.push('💧 Отличный уровень воды для отражений в мокром песке');
  }
  
  if (!safeForWalking) {
    recommendations.push('⚠️ Высокий прилив — будьте осторожны на пляже');
  }
  
  if (nextTide.type === 'low' && timeUntil < 2) {
    recommendations.push('📉 Скоро отлив — откроются новые участки пляжа');
  } else if (nextTide.type === 'high' && timeUntil < 2) {
    recommendations.push('📈 Скоро прилив — подготовьтесь к съёмке отражений');
  }

  const data: TideData = {
    current: {
      type: currentType,
      height: Math.round(currentHeight * 10) / 10,
      time: formatTime(currentHour)
    },
    nextTide: {
      type: nextTide.type,
      time: nextTide.time,
      height: nextTide.height,
      timeUntil: timeUntilStr
    },
    todayTides,
    tomorrowTides,
    recommendations,
    beachConditions: {
      sandExposed,
      goodForReflection,
      safeForWalking
    }
  };

  return NextResponse.json(data);
}
