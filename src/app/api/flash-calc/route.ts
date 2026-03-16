import { NextRequest, NextResponse } from 'next/server';

// Flash database with Guide Numbers (in meters at ISO 100)
const flashDatabase: Record<string, FlashInfo> = {
  'godox-v1': { name: 'Godox V1', brand: 'Godox', gn: 60, gnZoom: 200, minPower: 1/256, maxPower: 1, powerSteps: [1, 1/2, 1/4, 1/8, 1/16, 1/32, 1/64, 1/128, 1/256], ttl: true, hss: true, hssMax: 1/8000, rechargeTime: 1.5, type: 'speedlight', battery: 'Li-ion 2600mAh', weight: 430 },
  'godox-v860iii': { name: 'Godox V860III', brand: 'Godox', gn: 60, gnZoom: 200, minPower: 1/256, maxPower: 1, powerSteps: [1, 1/2, 1/4, 1/8, 1/16, 1/32, 1/64, 1/128, 1/256], ttl: true, hss: true, hssMax: 1/8000, rechargeTime: 1.5, type: 'speedlight', battery: 'Li-ion 2600mAh', weight: 470 },
  'godox-tt685': { name: 'Godox TT685 II', brand: 'Godox', gn: 60, gnZoom: 200, minPower: 1/128, maxPower: 1, powerSteps: [1, 1/2, 1/4, 1/8, 1/16, 1/32, 1/64, 1/128], ttl: true, hss: true, hssMax: 1/8000, rechargeTime: 2.5, type: 'speedlight', battery: '4×AA', weight: 350 },
  'godox-ad200pro': { name: 'Godox AD200 Pro', brand: 'Godox', gn: 60, gnFresnel: 88, gnZoom: 200, minPower: 1/256, maxPower: 1, powerSteps: [1, 1/2, 1/4, 1/8, 1/16, 1/32, 1/64, 1/128, 1/256], ttl: true, hss: true, hssMax: 1/8000, rechargeTime: 0.01, type: 'strobelight', battery: 'Li-ion 2900mAh', weight: 580 },
  'godox-ad400pro': { name: 'Godox AD400 Pro', brand: 'Godox', gn: 86, gnZoom: 200, minPower: 1/256, maxPower: 1, powerSteps: [1, 1/2, 1/4, 1/8, 1/16, 1/32, 1/64, 1/128, 1/256], ttl: false, hss: true, hssMax: 1/8000, rechargeTime: 0.3, type: 'strobelight', battery: 'Li-ion 2600mAh', weight: 2050 },
  'godox-ad600pro': { name: 'Godox AD600 Pro', brand: 'Godox', gn: 87, gnZoom: 200, minPower: 1/256, maxPower: 1, powerSteps: [1, 1/2, 1/4, 1/8, 1/16, 1/32, 1/64, 1/128, 1/256], ttl: false, hss: true, hssMax: 1/8000, rechargeTime: 0.9, type: 'strobelight', battery: 'Li-ion 2600mAh × 2', weight: 3050 },
  'nikon-sb5000': { name: 'Nikon SB-5000', brand: 'Nikon', gn: 54.8, gnZoom: 200, minPower: 1/256, maxPower: 1, powerSteps: [1, 1/2, 1/4, 1/8, 1/16, 1/32, 1/64, 1/128, 1/256], ttl: true, hss: true, hssMax: 1/8000, rechargeTime: 2.5, type: 'speedlight', battery: '4×AA', weight: 360 },
  'canon-el1': { name: 'Canon Speedlite EL-1', brand: 'Canon', gn: 60, gnZoom: 200, minPower: 1/1024, maxPower: 1, powerSteps: [1, 1/2, 1/4, 1/8, 1/16, 1/32, 1/64, 1/128, 1/256, 1/512, 1/1024], ttl: true, hss: true, hssMax: 1/8000, rechargeTime: 0.9, type: 'speedlight', battery: 'Li-ion 2670mAh', weight: 380 },
  'sony-f60rm2': { name: 'Sony HVL-F60RM2', brand: 'Sony', gn: 60, gnZoom: 200, minPower: 1/256, maxPower: 1, powerSteps: [1, 1/2, 1/4, 1/8, 1/16, 1/32, 1/64, 1/128, 1/256], ttl: true, hss: true, hssMax: 1/8000, rechargeTime: 2.2, type: 'speedlight', battery: '4×AA', weight: 435 },
  'profoto-a1x': { name: 'Profoto A1X', brand: 'Profoto', gn: 40, gnZoom: 105, minPower: 1/512, maxPower: 1, powerSteps: [1, 1/2, 1/4, 1/8, 1/16, 1/32, 1/64, 1/128, 1/256, 1/512], ttl: true, hss: true, hssMax: 1/8000, rechargeTime: 0.9, type: 'speedlight', battery: 'Li-ion 36Wh', weight: 560 },
  'yongnuo-yn560iv': { name: 'YongNuo YN560 IV', brand: 'YongNuo', gn: 58, gnZoom: 105, minPower: 1/128, maxPower: 1, powerSteps: [1, 1/2, 1/4, 1/8, 1/16, 1/32, 1/64, 1/128], ttl: false, hss: false, hssMax: 1/250, rechargeTime: 3, type: 'speedlight', battery: '4×AA', weight: 380 },
  'metz-mecablitz64': { name: 'Metz mecablitz 64 AF-1', brand: 'Metz', gn: 64, gnZoom: 200, minPower: 1/256, maxPower: 1, powerSteps: [1, 1/2, 1/4, 1/8, 1/16, 1/32, 1/64, 1/128, 1/256], ttl: true, hss: true, hssMax: 1/8000, rechargeTime: 2.0, type: 'speedlight', battery: '4×AA', weight: 395 }
};

interface FlashInfo {
  name: string;
  brand: string;
  gn: number;
  gnZoom: number;
  gnFresnel?: number;
  minPower: number;
  maxPower: number;
  powerSteps: number[];
  ttl: boolean;
  hss: boolean;
  hssMax: number;
  rechargeTime: number;
  type: 'speedlight' | 'strobelight';
  battery: string;
  weight: number;
}

// ND Filters database
const ndFilters: Record<string, { stops: number; factor: number; name: string; transmission: string }> = {
  'nd4': { stops: 2, factor: 4, name: 'ND4', transmission: '25%' },
  'nd8': { stops: 3, factor: 8, name: 'ND8', transmission: '12.5%' },
  'nd16': { stops: 4, factor: 16, name: 'ND16', transmission: '6.25%' },
  'nd32': { stops: 5, factor: 32, name: 'ND32', transmission: '3.12%' },
  'nd64': { stops: 6, factor: 64, name: 'ND64', transmission: '1.56%' },
  'nd100': { stops: 6.6, factor: 100, name: 'ND100', transmission: '1%' },
  'nd128': { stops: 7, factor: 128, name: 'ND128', transmission: '0.78%' },
  'nd256': { stops: 8, factor: 256, name: 'ND256', transmission: '0.39%' },
  'nd400': { stops: 8.6, factor: 400, name: 'ND400', transmission: '0.25%' },
  'nd500': { stops: 9, factor: 500, name: 'ND500', transmission: '0.2%' },
  'nd1000': { stops: 10, factor: 1000, name: 'ND1000', transmission: '0.1%' },
  'nd2000': { stops: 11, factor: 2000, name: 'ND2000', transmission: '0.05%' },
  'nd4000': { stops: 12, factor: 4000, name: 'ND4000', transmission: '0.025%' },
};

// Light modifiers and their light loss in stops
const lightModifiers: Record<string, { loss: number; name: string; description: string }> = {
  'bare': { loss: 0, name: 'Без модификатора', description: 'Прямая вспышка' },
  'diffuser': { loss: 0.5, name: 'Диффузор', description: 'Рассеивающая насадка' },
  'bounce-card': { loss: 1, name: 'Отражающая карта', description: 'Bounce card' },
  'softbox-small': { loss: 1.5, name: 'Маленький софтбокс', description: 'До 40см' },
  'softbox-medium': { loss: 2, name: 'Средний софтбокс', description: '40-60см' },
  'softbox-large': { loss: 2.5, name: 'Большой софтбокс', description: 'Более 60см' },
  'umbrella-silver': { loss: 1, name: 'Серебряный зонт', description: 'Мягкий с отражением' },
  'umbrella-white': { loss: 1.5, name: 'Белый зонт', description: 'Сквозной зонт' },
  'beauty-dish': { loss: 1, name: 'Beauty Dish', description: 'Красивая портретная засветка' },
  'snoot': { loss: 0, name: 'Снуп', description: 'Направленный луч' },
  'grid': { loss: 0.5, name: 'Грид/Соты', description: 'Узкий луч света' },
  'gel-ctb': { loss: 0.7, name: 'Гель CTB (синий)', description: 'Коррекция к дневному свету' },
  'gel-cto': { loss: 0.5, name: 'Гель CTO (оранжевый)', description: 'Коррекция к лампе накаливания' }
};

function findClosestPower(power: number, steps: number[]): { value: number; label: string; stops: number } {
  let closest = steps[0];
  let minDiff = Math.abs(steps[0] - power);
  
  for (const step of steps) {
    const diff = Math.abs(step - power);
    if (diff < minDiff) {
      minDiff = diff;
      closest = step;
    }
  }
  
  const stopsFromFull = -Math.log2(closest);
  
  if (closest >= 1) return { value: closest, label: '1/1', stops: 0 };
  const denominator = Math.round(1 / closest);
  return { value: closest, label: `1/${denominator}`, stops: Math.round(stopsFromFull * 10) / 10 };
}

function calculateFlashSettings(
  flash: FlashInfo,
  distance: number,
  aperture: number,
  iso: number,
  ndFilter: { stops: number; factor: number; name: string } | null,
  modifier: { loss: number; name: string },
  flashZoom: number,
  ambientEv: number,
  shutterSpeed: number
) {
  // Calculate effective Guide Number adjusted for ISO
  const gnBase = flash.gn;
  const gnISO = gnBase * Math.sqrt(iso / 100);
  
  // Adjust GN for zoom position
  const zoomRatio = flashZoom / flash.gnZoom;
  const gnZoomAdjusted = gnISO * Math.sqrt(Math.max(0.25, zoomRatio));
  
  // Calculate required GN for proper exposure
  let requiredGN = distance * aperture;
  
  // Account for modifier loss
  const effectiveGN = gnZoomAdjusted / Math.pow(2, modifier.loss / 2);
  
  // Calculate base power needed
  let powerRatio = Math.pow(requiredGN / effectiveGN, 2);
  
  // Apply ND filter compensation
  let ndCompensation = 0;
  if (ndFilter) {
    ndCompensation = ndFilter.stops;
    powerRatio *= ndFilter.factor;
  }
  
  // Check HSS requirements
  const needsHss = shutterSpeed < 1/250;
  const hssPenalty = needsHss && flash.hss ? 1.5 : 0;
  
  // Apply HSS penalty if needed
  if (hssPenalty > 0) {
    powerRatio *= Math.pow(2, hssPenalty);
  }
  
  // Clamp power to valid range
  const clampedPower = Math.max(flash.minPower, Math.min(flash.maxPower, powerRatio));
  
  // Find closest power setting
  const powerSetting = findClosestPower(clampedPower, flash.powerSteps);
  
  // Calculate effective distance range at this aperture
  const maxDistance = effectiveGN / aperture;
  const minDistance = maxDistance * Math.sqrt(flash.minPower);
  
  // Recommendations
  const recommendations: string[] = [];
  
  if (powerRatio > 0.9) {
    recommendations.push('⚠️ Вспышка на пределе мощности — увеличьте ISO или откройте диафрагму');
  }
  
  if (powerRatio < 0.1) {
    recommendations.push('💡 Мощность низкая — можно уменьшить ISO или закрыть диафрагму');
  }
  
  if (distance > maxDistance * 0.8) {
    recommendations.push('📏 Объект на пределе дистанции — подойдите ближе');
  }
  
  if (ndFilter && ndFilter.stops > 6) {
    recommendations.push('🕶️ Тёмный ND фильтр — убедитесь в достаточной мощности вспышки');
  }
  
  if (needsHss && !flash.hss) {
    recommendations.push('⚠️ HSS недоступна — используйте выдержку 1/250 или длиннее');
  }
  
  if (modifier.loss >= 2) {
    recommendations.push('📦 Модификатор снижает мощность — учитывайте при TTL');
  }
  
  if (flashZoom < 35) {
    recommendations.push('📐 Широкий зум уменьшает эффективный GN');
  }
  
  // Calculate aperture range for this distance
  const minAperture = effectiveGN / distance;
  const apertureRange = {
    min: Math.round(minAperture * 10) / 10,
    recommended: Math.round(minAperture * 0.7 * 10) / 10,
    max: Math.round(minAperture * 0.35 * 10) / 10
  };
  
  return {
    power: powerSetting,
    powerRatio: Math.round(clampedPower * 1000) / 1000,
    maxDistance: Math.round(maxDistance * 10) / 10,
    minDistance: Math.round(minDistance * 10) / 10,
    effectiveGN: Math.round(effectiveGN * 10) / 10,
    gnISO: Math.round(gnISO * 10) / 10,
    ndCompensation,
    needsHss,
    hssPenalty,
    apertureRange,
    recommendations,
    ambientEv
  };
}

// GET - Calculate flash settings
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  const flashId = searchParams.get('flash') || 'godox-v1';
  const distance = parseFloat(searchParams.get('distance') || '3');
  const aperture = parseFloat(searchParams.get('aperture') || '5.6');
  const iso = parseInt(searchParams.get('iso') || '100');
  const ndFilterId = searchParams.get('nd') || null;
  const modifierId = searchParams.get('modifier') || 'bare';
  const flashZoom = parseInt(searchParams.get('zoom') || '50');
  const ambientEv = parseFloat(searchParams.get('ambient') || '12');
  const shutterSpeed = parseFloat(searchParams.get('shutter') || '0.004');
  
  const flash = flashDatabase[flashId] || flashDatabase['godox-v1'];
  const ndFilter = ndFilterId ? ndFilters[ndFilterId] : null;
  const modifier = lightModifiers[modifierId] || lightModifiers['bare'];
  
  const settings = calculateFlashSettings(
    flash,
    distance,
    aperture,
    iso,
    ndFilter,
    modifier,
    flashZoom,
    ambientEv,
    shutterSpeed
  );
  
  return NextResponse.json({
    flash: { id: flashId, ...flash },
    ndFilter: ndFilter ? { id: ndFilterId, ...ndFilter } : null,
    modifier: { id: modifierId, ...modifier },
    input: { distance, aperture, iso, flashZoom, ambientEv, shutterSpeed },
    result: settings,
    quickReference: {
      powerLabel: settings.power.label,
      powerStops: settings.power.stops,
      explanation: `На дистанции ${distance}м с f/${aperture} используйте ${settings.power.label} мощности`,
      withND: ndFilter ? `С ${ndFilter.name}: компенсация +${ndFilter.stops} стопов` : null,
      hssNote: settings.needsHss ? `HSS активен: потеря ${settings.hssPenalty} стопов` : null
    }
  });
}

// POST - Return flash database for UI
export async function POST() {
  return NextResponse.json({
    flashes: Object.entries(flashDatabase).map(([id, flash]) => ({
      id,
      name: flash.name,
      brand: flash.brand,
      gn: flash.gn,
      type: flash.type,
      ttl: flash.ttl,
      hss: flash.hss
    })),
    ndFilters: Object.entries(ndFilters).map(([id, nd]) => ({ id, ...nd })),
    modifiers: Object.entries(lightModifiers).map(([id, mod]) => ({ id, ...mod }))
  });
}
