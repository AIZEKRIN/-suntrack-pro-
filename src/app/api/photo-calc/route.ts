import { NextRequest, NextResponse } from 'next/server';

interface PhotoCalcResult {
  // Sunny 16 rule
  sunny16: {
    iso: number;
    aperture: string;
    shutter: string;
    description: string;
  };
  // ND filter calculations
  ndFilters: {
    stops: number;
    factor: number;
    name: string;
    baseExposure: string;
    ndExposure: string;
  }[];
  // Depth of field
  dof: {
    nearFocus: number;
    farFocus: number;
    totalDoF: number;
    hyperfocal: number;
  } | null;
  // Exposure recommendations
  recommendations: string[];
  // Golden hour settings
  goldenHour: {
    aperture: string;
    shutter: string;
    iso: number;
    description: string;
  };
  // Night photography
  night: {
    aperture: string;
    shutter: string;
    iso: number;
    description: string;
  };
}

// Common shutter speeds
const shutterSpeeds = [
  { value: 1/4000, label: '1/4000' },
  { value: 1/2000, label: '1/2000' },
  { value: 1/1000, label: '1/1000' },
  { value: 1/500, label: '1/500' },
  { value: 1/250, label: '1/250' },
  { value: 1/125, label: '1/125' },
  { value: 1/60, label: '1/60' },
  { value: 1/30, label: '1/30' },
  { value: 1/15, label: '1/15' },
  { value: 1/8, label: '1/8' },
  { value: 1/4, label: '1/4' },
  { value: 1/2, label: '1/2' },
  { value: 1, label: '1"' },
  { value: 2, label: '2"' },
  { value: 4, label: '4"' },
  { value: 8, label: '8"' },
  { value: 15, label: '15"' },
  { value: 30, label: '30"' },
];

// ND Filters
const ndFilters = [
  { stops: 3, factor: 8, name: 'ND8' },
  { stops: 6, factor: 64, name: 'ND64' },
  { stops: 9, factor: 500, name: 'ND500' },
  { stops: 10, factor: 1000, name: 'ND1000' },
  { stops: 15, factor: 32000, name: 'ND32000' },
  { stops: 20, factor: 1000000, name: 'Big Stopper' },
];

function findClosestShutter(targetSeconds: number): string {
  let closest = shutterSpeeds[0];
  let minDiff = Math.abs(shutterSpeeds[0].value - targetSeconds);
  
  for (const speed of shutterSpeeds) {
    const diff = Math.abs(speed.value - targetSeconds);
    if (diff < minDiff) {
      minDiff = diff;
      closest = speed;
    }
  }
  
  return closest.label;
}

function formatExposure(seconds: number): string {
  if (seconds < 1) {
    const fraction = Math.round(1 / seconds);
    return `1/${fraction}`;
  } else if (seconds >= 1) {
    return `${Math.round(seconds)}"`;
  }
  return `${seconds.toFixed(2)}s`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const ev = parseFloat(searchParams.get('ev') || '15'); // Light level (EV)
  const iso = parseInt(searchParams.get('iso') || '100');
  const aperture = parseFloat(searchParams.get('aperture') || '16');
  const focalLength = parseInt(searchParams.get('focalLength') || '50');
  const subjectDistance = parseFloat(searchParams.get('distance') || '3');
  const sensorSize = searchParams.get('sensor') || 'full'; // full, apsc, m43

  // Calculate base exposure using Sunny 16
  // EV 15 = bright sun, EV 12 = overcast, EV 7 = indoor, EV -1 = night
  const baseShutter = (iso / 100) / (Math.pow(2, ev - 15) * aperture * aperture);
  
  // Sunny 16 rule
  const sunny16 = {
    iso: iso,
    aperture: 'f/16',
    shutter: findClosestShutter(1 / iso),
    description: `При ISO ${iso} используйте f/16 и выдержку 1/${iso} сек`
  };

  // ND Filter calculations
  const ndCalculations = ndFilters.map(nd => {
    const newExposure = baseShutter * nd.factor;
    return {
      stops: nd.stops,
      factor: nd.factor,
      name: nd.name,
      baseExposure: findClosestShutter(baseShutter),
      ndExposure: formatExposure(newExposure)
    };
  });

  // Depth of field calculation
  // Circle of confusion based on sensor size
  const coc = sensorSize === 'full' ? 0.03 : sensorSize === 'apsc' ? 0.02 : 0.015;
  
  const hyperfocal = (focalLength * focalLength) / (aperture * coc) + focalLength;
  const nearFocus = (subjectDistance * (hyperfocal - focalLength)) / 
                    (hyperfocal + subjectDistance - 2 * focalLength);
  const farFocus = (subjectDistance * (hyperfocal - focalLength)) / 
                   (hyperfocal - subjectDistance);
  
  const dof = subjectDistance < hyperfocal ? {
    nearFocus: Math.max(0, nearFocus / 1000).toFixed(2),
    farFocus: Math.max(0, farFocus / 1000).toFixed(2),
    totalDoF: Math.max(0, (farFocus - nearFocus) / 1000).toFixed(2),
    hyperfocal: (hyperfocal / 1000).toFixed(1)
  } : null;

  // Exposure recommendations
  const recommendations: string[] = [];
  
  if (ev >= 15) {
    recommendations.push('☀️ Яркий солнечный день — используйте ND фильтр для портретов');
    recommendations.push('📸 Для пейзажей: f/8-f/11 для максимальной резкости');
  } else if (ev >= 12) {
    recommendations.push('⛅ Переменная облачность — отличный свет для портретов');
    recommendations.push('🎬 Можно снимать видео без ND фильтра');
  } else if (ev >= 9) {
    recommendations.push('☁️ Пасмурно — мягкий рассеянный свет');
    recommendations.push('💡 Для портретов можно использовать отражатель');
  } else if (ev >= 5) {
    recommendations.push('🌆 Сумерки / в помещении — используйте штатив');
    recommendations.push('🔦 Рекомендуется внешняя вспышка');
  } else {
    recommendations.push('🌙 Ночная съёмка — обязательно штатив');
    recommendations.push('⏱️ Используйте длинные выдержки или высокое ISO');
  }

  // Golden hour settings
  const goldenHour = {
    aperture: 'f/2.8 - f/5.6',
    shutter: '1/125 - 1/500',
    iso: 200,
    description: 'Тёплый мягкий свет, идеален для портретов и пейзажей'
  };

  // Night photography settings
  const night = {
    aperture: 'f/1.4 - f/2.8',
    shutter: '15" - 30"',
    iso: 800,
    description: 'Используйте штатив, снимайте в RAW'
  };

  const result: PhotoCalcResult = {
    sunny16,
    ndFilters: ndCalculations,
    dof: dof ? {
      nearFocus: parseFloat(dof.nearFocus),
      farFocus: parseFloat(dof.farFocus),
      totalDoF: parseFloat(dof.totalDoF),
      hyperfocal: parseFloat(dof.hyperfocal)
    } : null,
    recommendations,
    goldenHour,
    night
  };

  return NextResponse.json(result);
}
