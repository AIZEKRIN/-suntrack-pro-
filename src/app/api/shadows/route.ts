import { NextRequest, NextResponse } from 'next/server';

interface ShadowData {
  sunAltitude: number;
  sunAzimuth: number;
  shadowRatio: number; // shadow length / object height
  shadowDirection: number; // degrees from north
  shadowDirectionName: string;
  shadowLength: number; // for 1m object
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
}

// Calculate shadow direction (opposite to sun azimuth)
function getShadowDirection(sunAzimuth: number): { direction: number; name: string } {
  const shadowAzimuth = (sunAzimuth + 180) % 360;
  const directions = ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'];
  const index = Math.round(shadowAzimuth / 45) % 8;
  return { direction: shadowAzimuth, name: directions[index] };
}

// Calculate shadow ratio based on sun altitude
// shadow_ratio = 1 / tan(sun_altitude)
function getShadowRatio(sunAltitude: number): number {
  if (sunAltitude <= 0) return Infinity;
  const radians = sunAltitude * Math.PI / 180;
  return 1 / Math.tan(radians);
}

// Calculate sun position for given time
function getSunPosition(lat: number, _lon: number, hour: number): { altitude: number; azimuth: number } {
  // Simplified sun position calculation
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const declination = -23.45 * Math.cos((360 / 365) * (dayOfYear + 10) * Math.PI / 180);
  const hourAngle = (hour - 12) * 15;
  
  const latRad = lat * Math.PI / 180;
  const decRad = declination * Math.PI / 180;
  const haRad = hourAngle * Math.PI / 180;
  
  // Altitude
  const sinAlt = Math.sin(latRad) * Math.sin(decRad) + Math.cos(latRad) * Math.cos(decRad) * Math.cos(haRad);
  const altitude = Math.asin(sinAlt) * 180 / Math.PI;
  
  // Azimuth
  const cosAz = (Math.sin(decRad) - Math.sin(latRad) * sinAlt) / (Math.cos(latRad) * Math.cos(altitude * Math.PI / 180));
  let azimuth = Math.acos(Math.max(-1, Math.min(1, cosAz))) * 180 / Math.PI;
  if (hour > 12) azimuth = 360 - azimuth;
  
  return { altitude, azimuth };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get('lat') || '55.7558');
  const lon = parseFloat(searchParams.get('lon') || '37.6173');
  const objectHeight = parseFloat(searchParams.get('height') || '1');

  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;
  
  // Current position
  const currentPos = getSunPosition(lat, lon, currentHour);
  const shadowRatio = getShadowRatio(currentPos.altitude);
  const shadowDir = getShadowDirection(currentPos.azimuth);
  
  // Hourly forecast
  const hourlyForecast: { time: string; altitude: number; azimuth: number; shadowRatio: number; shadowDirection: number }[] = [];
  for (let h = 6; h <= 20; h++) {
    const pos = getSunPosition(lat, lon, h);
    const ratio = getShadowRatio(pos.altitude);
    const dir = getShadowDirection(pos.azimuth);
    
    hourlyForecast.push({
      time: `${String(h).padStart(2, '0')}:00`,
      altitude: Math.round(pos.altitude * 10) / 10,
      azimuth: Math.round(pos.azimuth * 10) / 10,
      shadowRatio: ratio === Infinity ? 999 : Math.round(ratio * 10) / 10,
      shadowDirection: Math.round(dir.direction)
    });
  }
  
  // Golden hour shadows (long, dramatic)
  const goldenHourShadow = {
    morning: '06:30 - 08:00',
    evening: '17:30 - 19:00'
  };
  
  // Recommendations
  const recommendations = [];
  
  if (currentPos.altitude < 0) {
    recommendations.push('🌙 Солнце за горизонтом. Тени не видны.');
  } else if (currentPos.altitude < 10) {
    recommendations.push('🌅 Низкое солнце — очень длинные тени. Идеально для драматичных снимков!');
  } else if (currentPos.altitude < 30) {
    recommendations.push('✨ Хорошее время для игры света и тени.');
  } else if (currentPos.altitude < 45) {
    recommendations.push('☀️ Умеренные тени, хороший баланс.');
  } else {
    recommendations.push('🌞 Высокое солнце — короткие тени. Подождите до вечера.');
  }
  
  if (shadowRatio < 3 && currentPos.altitude > 0) {
    recommendations.push('📐 Коэффициент тени < 3 — можно использовать для портретов.');
  }

  const data: ShadowData = {
    sunAltitude: Math.round(currentPos.altitude * 10) / 10,
    sunAzimuth: Math.round(currentPos.azimuth * 10) / 10,
    shadowRatio: shadowRatio === Infinity ? Infinity : Math.round(shadowRatio * 100) / 100,
    shadowDirection: Math.round(shadowDir.direction),
    shadowDirectionName: shadowDir.name,
    shadowLength: shadowRatio === Infinity ? Infinity : Math.round(shadowRatio * objectHeight * 100) / 100,
    hourlyForecast: hourlyForecast as any,
    goldenHourShadow,
    recommendations
  };

  return NextResponse.json(data);
}
