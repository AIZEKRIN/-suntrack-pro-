import { NextRequest, NextResponse } from 'next/server';

// Moon phase calculation based on Jean Meeus algorithm

interface MoonData {
  phase: number; // 0-1
  phaseName: string;
  illumination: number; // percentage
  age: number; // days since new moon
  distance: number; // km
  moonrise: string;
  moonset: string;
  nextNewMoon: string;
  nextFullMoon: string;
  zodiac: string;
  emoji: string;
  isGoodForNightPhotography: boolean;
}

// Calculate Julian Date
function getJulianDate(date: Date): number {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate() + date.getUTCHours() / 24 + date.getUTCMinutes() / 1440;

  let y = year;
  let m = month;
  
  if (m <= 2) {
    y -= 1;
    m += 12;
  }

  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);

  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

// Get moon phase name
function getMoonPhaseName(phase: number): string {
  if (phase < 0.03 || phase > 0.97) return 'Новолуние';
  if (phase < 0.22) return 'Молодая луна';
  if (phase < 0.28) return 'Первая четверть';
  if (phase < 0.47) return 'Прибывающая луна';
  if (phase < 0.53) return 'Полнолуние';
  if (phase < 0.72) return 'Убывающая луна';
  if (phase < 0.78) return 'Последняя четверть';
  return 'Старая луна';
}

// Get moon emoji based on phase
function getMoonEmoji(phase: number): string {
  if (phase < 0.03 || phase > 0.97) return '🌑';
  if (phase < 0.22) return '🌒';
  if (phase < 0.28) return '🌓';
  if (phase < 0.47) return '🌔';
  if (phase < 0.53) return '🌕';
  if (phase < 0.72) return '🌖';
  if (phase < 0.78) return '🌗';
  return '🌘';
}

// Calculate moon position (for rise/set times)
function calculateMoonPosition(jd: number): { distance: number } {
  const T = (jd - 2451545.0) / 36525.0;
  const M = (134.9633964 + 477198.8675055 * T) % 360;
  const Mrad = M * Math.PI / 180;
  const distance = 385000 - 20000 * Math.cos(Mrad);
  return { distance };
}

// Calculate moonrise and moonset (approximation)
function calculateMoonRiseSet(lat: number, _lon: number, date: Date): { rise: string; set: string } {
  const jd = getJulianDate(date);
  const meanMoonAge = ((jd - 2451550.1) % 29.530588853 + 29.530588853) % 29.530588853;
  const phase = meanMoonAge / 29.530588853;
  
  // Moon rises ~50 minutes later each day
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const baseOffset = (dayOfYear * 50 / 60) % 24;
  
  // Adjust for latitude
  const latCorrection = Math.abs(lat) / 90 * 2;
  
  const riseHour = (18 + phase * 12 + baseOffset * 0.3) % 24;
  const setHour = (riseHour + 10 + latCorrection) % 24;
  
  const formatTime = (h: number): string => {
    const hour = Math.floor(h) % 24;
    const min = Math.floor((h % 1) * 60);
    return `${String(hour).padStart(2, '0')}:${String(Math.abs(min)).padStart(2, '0')}`;
  };
  
  return {
    rise: formatTime(riseHour),
    set: formatTime(setHour)
  };
}

// Julian date to date string
function jdToDate(jd: number): string {
  const z = Math.floor(jd + 0.5);
  const a = z < 2299161 ? z : z + 1 + Math.floor((z - 1867216.25) / 36524.25) - Math.floor(Math.floor((z - 1867216.25) / 36524.25) / 4);
  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);
  const day = b - d - Math.floor(30.6001 * e);
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;
  const date = new Date(Date.UTC(year, month - 1, Math.floor(day)));
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

// Get zodiac sign
function getMoonZodiac(jd: number): string {
  const T = (jd - 2451545.0) / 36525.0;
  const L = (218.3164477 + 481267.88123421 * T) % 360;
  const signs = ['Овен ♈', 'Телец ♉', 'Близнецы ♊', 'Рак ♋', 'Лев ♌', 'Дева ♍', 
                 'Весы ♎', 'Скорпион ♏', 'Стрелец ♐', 'Козерог ♑', 'Водолей ♒', 'Рыбы ♓'];
  return signs[Math.floor(L / 30)];
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  const date = new Date();
  const jd = getJulianDate(date);
  
  const knownNewMoon = 2451550.1;
  const synodicMonth = 29.530588853;
  const moonAge = ((jd - knownNewMoon) % synodicMonth + synodicMonth) % synodicMonth;
  const phase = moonAge / synodicMonth;
  const illumination = (1 - Math.cos(2 * Math.PI * phase)) / 2 * 100;
  const moonPos = calculateMoonPosition(jd);
  const { rise, set } = calculateMoonRiseSet(lat ? parseFloat(lat) : 55.7558, lon ? parseFloat(lon) : 37.6173, date);
  
  // Next new/full moon
  const cyclesNew = Math.floor((jd - knownNewMoon) / synodicMonth);
  const nextNew = knownNewMoon + (cyclesNew + 1) * synodicMonth;
  const nextFull = knownNewMoon + (cyclesNew + 0.5) * synodicMonth;
  if (nextFull < jd) {
    const nextFullCycles = Math.floor((jd - knownNewMoon - synodicMonth / 2) / synodicMonth);
    const _nextFull = knownNewMoon + synodicMonth / 2 + (nextFullCycles + 1) * synodicMonth;
  }
  
  // Good for night photography: new moon or crescent
  const isGoodForNight = phase < 0.15 || phase > 0.85;

  const moonData: MoonData = {
    phase: Math.round(phase * 1000) / 1000,
    phaseName: getMoonPhaseName(phase),
    illumination: Math.round(illumination),
    age: Math.round(moonAge * 10) / 10,
    distance: Math.round(moonPos.distance),
    moonrise: rise,
    moonset: set,
    nextNewMoon: jdToDate(nextNew),
    nextFullMoon: jdToDate(nextFull > jd ? nextFull : nextNew - synodicMonth / 2 + synodicMonth),
    zodiac: getMoonZodiac(jd),
    emoji: getMoonEmoji(phase),
    isGoodForNightPhotography: isGoodForNight
  };

  return NextResponse.json(moonData);
}
