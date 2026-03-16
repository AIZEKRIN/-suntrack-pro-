import { NextRequest, NextResponse } from 'next/server';

// Convert degrees to radians
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// Convert radians to degrees
function toDegrees(radians: number): number {
  return radians * (180 / Math.PI);
}

// Calculate Julian Date
function getJulianDate(date: Date): number {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  const hour = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;

  let y = year;
  let m = month;
  
  if (m <= 2) {
    y -= 1;
    m += 12;
  }

  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);

  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + hour + b - 1524.5;
}

// Calculate sun position
interface SunPosition {
  azimuth: number;
  elevation: number;
  declination: number;
  rightAscension: number;
  equationOfTime: number;
  hourAngle: number;
  isDay: boolean;
}

function calculateSunPosition(lat: number, lon: number, date: Date): SunPosition {
  const jd = getJulianDate(date);
  
  // Julian centuries from J2000.0
  const t = (jd - 2451545.0) / 36525.0;

  // Geometric mean longitude of the sun (degrees)
  const L0 = (280.46646 + 36000.76983 * t + 0.0003032 * t * t) % 360;

  // Mean anomaly of the sun (degrees)
  const M = (357.52911 + 35999.05029 * t - 0.0001537 * t * t) % 360;

  // Eccentricity of Earth's orbit
  const e = 0.016708634 - 0.000042037 * t - 0.0000001267 * t * t;

  // Sun's equation of center
  const Mrad = toRadians(M);
  const C = (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(Mrad)
    + (0.019993 - 0.000101 * t) * Math.sin(2 * Mrad)
    + 0.000289 * Math.sin(3 * Mrad);

  // Sun's true longitude
  const sunTrueLong = L0 + C;

  // Sun's apparent longitude (adjust for nutation and aberration)
  const omega = 125.04 - 1934.136 * t;
  const sunAppLong = sunTrueLong - 0.00569 - 0.00478 * Math.sin(toRadians(omega));

  // Obliquity of the ecliptic
  const obliquity = 23.439291 - 0.013004167 * t - 0.00000016389 * t * t;

  // Corrected obliquity
  const obliquityCorrected = obliquity + 0.00256 * Math.cos(toRadians(omega));

  // Sun's declination
  const sunRad = toRadians(sunAppLong);
  const obliquityRad = toRadians(obliquityCorrected);
  const declination = toDegrees(Math.asin(Math.sin(obliquityRad) * Math.sin(sunRad)));

  // Right ascension
  const rightAscension = toDegrees(Math.atan2(
    Math.cos(obliquityRad) * Math.sin(sunRad),
    Math.cos(sunRad)
  ));

  // Equation of time (minutes)
  const y = Math.tan(toRadians(obliquityCorrected) / 2);
  const y2 = y * y;
  const L0rad = toRadians(L0);
  const eqTime = 4 * toDegrees(
    y2 * Math.sin(2 * L0rad)
    - 2 * e * Math.sin(Mrad)
    + 4 * e * y * Math.sin(Mrad) * Math.cos(2 * L0rad)
    - 0.5 * y2 * Math.sin(4 * L0rad)
    - 1.25 * e * e * Math.sin(2 * Mrad)
  );

  // Hour angle calculation
  // Get UTC time in hours
  const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  
  // Solar time = UTC + longitude/15 + equation of time/60
  const solarTime = utcHours + lon / 15 + eqTime / 60;
  
  // Hour angle (0 at solar noon, negative in morning, positive in afternoon)
  let hourAngle = (solarTime - 12) * 15;
  if (hourAngle > 180) hourAngle -= 360;
  if (hourAngle < -180) hourAngle += 360;

  // Solar zenith and elevation
  const latRad = toRadians(lat);
  const decRad = toRadians(declination);
  const haRad = toRadians(hourAngle);

  const zenithAngle = toDegrees(Math.acos(
    Math.sin(latRad) * Math.sin(decRad)
    + Math.cos(latRad) * Math.cos(decRad) * Math.cos(haRad)
  ));

  const elevation = 90 - zenithAngle;

  // Azimuth
  let azimuth = toDegrees(Math.atan2(
    Math.sin(haRad),
    Math.cos(haRad) * Math.sin(latRad) - Math.tan(decRad) * Math.cos(latRad)
  ));
  azimuth = (azimuth + 180) % 360;
  if (azimuth < 0) azimuth += 360;

  const isDay = elevation > 0;

  return {
    azimuth: Math.round(azimuth * 10) / 10,
    elevation: Math.round(elevation * 10) / 10,
    declination: Math.round(declination * 100) / 100,
    rightAscension: Math.round(rightAscension * 100) / 100,
    equationOfTime: Math.round(eqTime * 10) / 10,
    hourAngle: Math.round(hourAngle * 10) / 10,
    isDay
  };
}

// Calculate sun trajectory for the day
interface SunTrajectoryPoint {
  time: string;
  azimuth: number;
  elevation: number;
}

function calculateSunTrajectory(lat: number, lon: number, date: Date): SunTrajectoryPoint[] {
  const trajectory: SunTrajectoryPoint[] = [];
  const startOfDay = new Date(date);
  startOfDay.setUTCHours(0, 0, 0, 0);

  for (let i = 0; i < 96; i++) { // Every 15 minutes
    const time = new Date(startOfDay.getTime() + i * 15 * 60 * 1000);
    const pos = calculateSunPosition(lat, lon, time);
    trajectory.push({
      time: `${String(time.getUTCHours()).padStart(2, '0')}:${String(time.getUTCMinutes()).padStart(2, '0')}`,
      azimuth: pos.azimuth,
      elevation: pos.elevation
    });
  }

  return trajectory;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');
  const timeParam = searchParams.get('time');
  const trajectory = searchParams.get('trajectory');

  if (!lat || !lon) {
    return NextResponse.json(
      { error: 'Latitude and longitude are required' },
      { status: 400 }
    );
  }

  const latitude = parseFloat(lat);
  const longitude = parseFloat(lon);
  const date = timeParam ? new Date(timeParam) : new Date();

  if (trajectory === 'true') {
    return NextResponse.json({
      trajectory: calculateSunTrajectory(latitude, longitude, date)
    });
  }

  const sunPosition = calculateSunPosition(latitude, longitude, date);

  return NextResponse.json(sunPosition);
}
