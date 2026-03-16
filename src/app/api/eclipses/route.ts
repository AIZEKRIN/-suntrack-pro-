import { NextRequest, NextResponse } from 'next/server';

interface EclipseData {
  nextSolar: {
    date: string;
    type: 'total' | 'annular' | 'partial' | 'hybrid';
    visibility: string;
    magnitude: number;
    duration: string;
    visibleHere: boolean;
  } | null;
  nextLunar: {
    date: string;
    type: 'total' | 'partial' | 'penumbral';
    visibility: string;
    duration: string;
    visibleHere: boolean;
  } | null;
  upcomingEclipses: {
    date: string;
    type: string;
    kind: 'solar' | 'lunar';
    visibility: string;
  }[];
  recommendations: string[];
}

// Known upcoming eclipses (simplified - in real app would calculate)
const solarEclipses = [
  { date: '2026-08-12', type: 'total' as const, visibility: 'Arctic, Greenland, Iceland, Spain', magnitude: 1.047, duration: '2m 18s' },
  { date: '2027-08-02', type: 'total' as const, visibility: 'Spain, North Africa, Middle East', magnitude: 1.079, duration: '6m 23s' },
  { date: '2028-07-22', type: 'total' as const, visibility: 'Australia, New Zealand', magnitude: 1.056, duration: '5m 10s' },
  { date: '2030-11-25', type: 'total' as const, visibility: 'South Africa, Indian Ocean, Australia', magnitude: 1.055, duration: '3m 44s' },
];

const lunarEclipses = [
  { date: '2025-03-14', type: 'total' as const, visibility: 'Americas, Europe, Africa', duration: '1h 5m' },
  { date: '2025-09-07', type: 'total' as const, visibility: 'Europe, Africa, Asia, Australia', duration: '1h 22m' },
  { date: '2026-03-03', type: 'total' as const, visibility: 'Americas, Europe, Africa', duration: '58m' },
  { date: '2026-08-28', type: 'partial' as const, visibility: 'Americas, Europe, Africa', duration: '3h 18m' },
];

function isDateAfter(dateStr: string): boolean {
  return new Date(dateStr) > new Date();
}

function isLocationVisible(visibility: string, lat: number, lon: number): boolean {
  // Simplified visibility check
  const visibility_lower = visibility.toLowerCase();
  
  if (lat > 50 && lon > -10 && lon < 40) {
    // Europe
    return visibility_lower.includes('europe') || visibility_lower.includes('spain') || visibility_lower.includes('iceland');
  }
  if (lat > 25 && lat < 50 && lon > -130 && lon < -60) {
    // North America
    return visibility_lower.includes('america') || visibility_lower.includes('us');
  }
  if (lat < 0 && lon > 90 && lon < 180) {
    // Australia
    return visibility_lower.includes('australia');
  }
  if (lat < 20 && lon > -20 && lon < 50) {
    // Africa
    return visibility_lower.includes('africa');
  }
  if (lat > 0 && lon > 50 && lon < 150) {
    // Asia
    return visibility_lower.includes('asia') || visibility_lower.includes('middle east');
  }
  
  return false;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get('lat') || '55.7558');
  const lon = parseFloat(searchParams.get('lon') || '37.6173');

  // Find next solar eclipse
  const nextSolar = solarEclipses
    .filter(e => isDateAfter(e.date))
    .map(e => ({
      ...e,
      date: new Date(e.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
      visibleHere: isLocationVisible(e.visibility, lat, lon)
    }))[0] || null;

  // Find next lunar eclipse
  const nextLunar = lunarEclipses
    .filter(e => isDateAfter(e.date))
    .map(e => ({
      ...e,
      date: new Date(e.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
      visibleHere: isLocationVisible(e.visibility, lat, lon)
    }))[0] || null;

  // Upcoming eclipses list
  const upcomingEclipses = [
    ...solarEclipses.filter(e => isDateAfter(e.date)).slice(0, 3).map(e => ({
      date: new Date(e.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' }),
      type: e.type === 'total' ? 'Полное' : e.type === 'annular' ? 'Кольцевое' : 'Частичное',
      kind: 'solar' as const,
      visibility: e.visibility
    })),
    ...lunarEclipses.filter(e => isDateAfter(e.date)).slice(0, 3).map(e => ({
      date: new Date(e.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' }),
      type: e.type === 'total' ? 'Полное' : e.type === 'partial' ? 'Частичное' : 'Полутеневое',
      kind: 'lunar' as const,
      visibility: e.visibility
    }))
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(0, 6);

  // Recommendations
  const recommendations = [];
  
  if (nextSolar?.visibleHere) {
    recommendations.push(`☀️ Ближайшее солнечное затмение видно в вашем регионе: ${nextSolar.date}!`);
    recommendations.push('📸 Не забудьте солнечный фильтр для съёмки!');
  } else if (nextSolar) {
    recommendations.push(`☀️ Следующее солнечное затмение: ${nextSolar.date}`);
    recommendations.push(`📍 Видно в: ${nextSolar.visibility}`);
  }
  
  if (nextLunar?.visibleHere) {
    recommendations.push(`🌙 Ближайшее лунное затмение видно в вашем регионе: ${nextLunar.date}`);
    recommendations.push('📸 Отличная возможность для съёмки красной луны!');
  } else if (nextLunar) {
    recommendations.push(`🌙 Следующее лунное затмение: ${nextLunar.date}`);
    recommendations.push(`📍 Видно в: ${nextLunar.visibility}`);
  }
  
  recommendations.push('💡 Для съёмки затмений используйте штатив и телеобъектив');

  const data: EclipseData = {
    nextSolar,
    nextLunar,
    upcomingEclipses,
    recommendations
  };

  return NextResponse.json(data);
}
