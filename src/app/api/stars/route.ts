import { NextRequest, NextResponse } from 'next/server';

interface StarsData {
  milkyWay: {
    isVisible: boolean;
    position: string;
    riseTime: string;
    setTime: string;
    bestTime: string;
    coreVisible: boolean;
  };
  visibility: {
    quality: 'excellent' | 'good' | 'moderate' | 'poor';
    qualityDescription: string;
    bortleScale: number;
    limitingMagnitude: number;
  };
  moonInterference: {
    level: 'none' | 'low' | 'moderate' | 'high';
    description: string;
  };
  planets: {
    name: string;
    visible: boolean;
    riseTime: string;
    setTime: string;
    magnitude: number;
  }[];
  meteorShowers: {
    name: string;
    peak: string;
    rate: number;
    active: boolean;
  }[];
  recommendations: string[];
}

// Calculate if Milky Way core is visible
function isMilkyWayCoreVisible(date: Date, latitude: number): boolean {
  const month = date.getMonth();
  const hour = date.getHours();
  
  // Core is best visible from March to September in Northern Hemisphere
  // And from September to March in Southern Hemisphere
  if (latitude > 0) {
    return month >= 2 && month <= 8;
  } else {
    return month <= 1 || month >= 8;
  }
}

// Get Milky Way position
function getMilkyWayPosition(hour: number): string {
  if (hour >= 20 || hour < 2) return 'На востоке';
  if (hour >= 2 && hour < 6) return 'На юге';
  if (hour >= 6 && hour < 10) return 'На западе';
  return 'Ниже горизонта';
}

// Calculate visibility quality based on conditions
function getVisibilityQuality(moonPhase: number, cloudCover: number, humidity: number): {
  quality: 'excellent' | 'good' | 'moderate' | 'poor';
  description: string;
} {
  let score = 100;
  
  // Moon interference
  if (moonPhase > 0.5) score -= 40;
  else if (moonPhase > 0.25) score -= 20;
  
  // Clouds
  score -= cloudCover * 0.5;
  
  // Humidity (affects transparency)
  if (humidity > 80) score -= 15;
  else if (humidity > 60) score -= 5;
  
  if (score >= 80) return { quality: 'excellent', description: '🌟 Отличные условия для астрофотографии' };
  if (score >= 60) return { quality: 'good', description: '✨ Хорошие условия' };
  if (score >= 40) return { quality: 'moderate', description: '🌙 Умеренные условия' };
  return { quality: 'poor', description: '☁️ Плохие условия' };
}

// Get Bortle scale (light pollution estimate)
function estimateBortleScale(): number {
  // In real app, would use light pollution maps
  // Return random for demo
  return Math.floor(Math.random() * 4) + 3; // 3-6 for suburban areas
}

// Get limiting magnitude based on Bortle
function getLimitingMagnitude(bortle: number): number {
  // Approximate limiting magnitude for naked eye
  return 7 - bortle * 0.5;
}

// Moon interference level
function getMoonInterference(moonPhase: number, moonAltitude: number): { level: string; description: string } {
  if (moonPhase < 0.1 || moonAltitude < -10) {
    return { level: 'none', description: '🌙 Луна не мешает наблюдениям' };
  }
  if (moonPhase < 0.25 || moonAltitude < 0) {
    return { level: 'low', description: '🌙 Луна слегка мешает' };
  }
  if (moonPhase < 0.6) {
    return { level: 'moderate', description: '🌤️ Луна существенно мешает наблюдениям' };
  }
  return { level: 'high', description: '☀️ Луна яркая, условия плохие' };
}

// Visible planets
function getVisiblePlanets(date: Date): StarsData['planets'] {
  // Simplified - in real app would calculate actual positions
  const hour = date.getHours();
  const month = date.getMonth();
  
  return [
    {
      name: 'Венера',
      visible: hour > 18 || hour < 6,
      riseTime: '05:30',
      setTime: '19:45',
      magnitude: -4.2
    },
    {
      name: 'Марс',
      visible: hour > 20 || hour < 4,
      riseTime: '22:15',
      setTime: '04:30',
      magnitude: 1.2
    },
    {
      name: 'Юпитер',
      visible: hour > 21 || hour < 5,
      riseTime: '21:00',
      setTime: '05:15',
      magnitude: -2.5
    },
    {
      name: 'Сатурн',
      visible: hour > 22 || hour < 3,
      riseTime: '23:30',
      setTime: '03:45',
      magnitude: 0.8
    }
  ];
}

// Meteor showers
function getMeteorShowers(date: Date): StarsData['meteorShowers'] {
  const month = date.getMonth();
  const day = date.getDate();
  
  const showers = [
    { name: 'Квадрантиды', peakMonth: 0, peakDay: 3, rate: 120 },
    { name: 'Лириды', peakMonth: 3, peakDay: 22, rate: 18 },
    { name: 'Эта-Аквариды', peakMonth: 4, peakDay: 5, rate: 50 },
    { name: 'Персеиды', peakMonth: 7, peakDay: 12, rate: 100 },
    { name: 'Ориониды', peakMonth: 9, peakDay: 21, rate: 20 },
    { name: 'Леониды', peakMonth: 10, peakDay: 17, rate: 15 },
    { name: 'Геминиды', peakMonth: 11, peakDay: 14, rate: 150 }
  ];
  
  return showers.map(s => {
    const isActive = Math.abs(month - s.peakMonth) <= 0 && Math.abs(day - s.peakDay) <= 7;
    const peakDate = new Date(date.getFullYear(), s.peakMonth, s.peakDay);
    return {
      name: s.name,
      peak: peakDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
      rate: s.rate,
      active: isActive
    };
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get('lat') || '55.7558');
  const cloudCover = parseFloat(searchParams.get('clouds') || '20');
  const humidity = parseFloat(searchParams.get('humidity') || '50');
  const moonPhase = parseFloat(searchParams.get('moonPhase') || '0.3');

  const now = new Date();
  const hour = now.getHours();
  const isNight = hour < 6 || hour > 20;
  
  // Milky Way
  const coreVisible = isMilkyWayCoreVisible(now, lat);
  const visibilityQuality = getVisibilityQuality(moonPhase, cloudCover, humidity);
  const bortle = estimateBortleScale();
  const moonInterference = getMoonInterference(moonPhase, isNight ? 30 : -20);

  const data: StarsData = {
    milkyWay: {
      isVisible: isNight && cloudCover < 50,
      position: isNight ? getMilkyWayPosition(hour) : 'Ниже горизонта',
      riseTime: '22:30',
      setTime: '04:15',
      bestTime: '00:00 - 02:00',
      coreVisible
    },
    visibility: {
      quality: visibilityQuality.quality,
      qualityDescription: visibilityQuality.description,
      bortleScale: bortle,
      limitingMagnitude: getLimitingMagnitude(bortle)
    },
    moonInterference: moonInterference as { level: 'none' | 'low' | 'moderate' | 'high'; description: string },
    planets: getVisiblePlanets(now),
    meteorShowers: getMeteorShowers(now),
    recommendations: []
  };

  // Add recommendations
  if (data.milkyWay.isVisible && data.milkyWay.coreVisible) {
    data.recommendations.push('🌌 Млечный Путь виден! Лучшее время для астрофотографии.');
  }
  
  if (moonInterference.level === 'none' || moonInterference.level === 'low') {
    data.recommendations.push('🌙 Отличное время для съёмки звёзд без лунной засветки.');
  }
  
  const activeShowers = data.meteorShowers.filter(s => s.active);
  if (activeShowers.length > 0) {
    data.recommendations.push(`☄️ Активен метеорный поток: ${activeShowers.map(s => s.name).join(', ')}`);
  }
  
  if (bortle <= 4) {
    data.recommendations.push('🌟 Тёмное небо! Можно снимать туманности и галактики.');
  } else {
    data.recommendations.push('💡 Световое загрязнение. Снимайте с узкими фильтрами.');
  }

  return NextResponse.json(data);
}
