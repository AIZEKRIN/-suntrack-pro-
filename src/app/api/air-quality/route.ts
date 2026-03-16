import { NextRequest, NextResponse } from 'next/server';

interface AirQualityData {
  // Dew point (точка росы)
  dewPoint: number;
  dewPointDescription: string;
  lensRisk: 'low' | 'medium' | 'high';
  lensRiskDescription: string;
  // Air quality (качество воздуха)
  aqi: number;
  aqiCategory: string;
  aqiDescription: string;
  // Humidity comfort
  humidityComfort: string;
  // Visibility impact
  visibilityImpact: string;
  // Photography recommendations
  recommendations: string[];
}

// Calculate dew point using Magnus formula
function calculateDewPoint(temperature: number, humidity: number): number {
  const a = 17.27;
  const b = 237.7;
  const alpha = ((a * temperature) / (b + temperature)) + Math.log(humidity / 100);
  return (b * alpha) / (a - alpha);
}

// Get dew point description
function getDewPointDescription(dewPoint: number, temp: number): string {
  const diff = temp - dewPoint;
  if (diff > 15) return 'Очень сухой воздух';
  if (diff > 10) return 'Комфортная влажность';
  if (diff > 5) return 'Небольшая влажность';
  if (diff > 2) return 'Повышенная влажность';
  return 'Высокая влажность, возможен конденсат';
}

// Assess lens fogging risk
function assessLensRisk(dewPoint: number, temperature: number): { risk: 'low' | 'medium' | 'high'; description: string } {
  const diff = temperature - dewPoint;
  
  if (diff < 2) {
    return {
      risk: 'high',
      description: '⚠️ Высокий риск запотевания объектива! Держите камеру в тепле перед выходом.'
    };
  }
  if (diff < 5) {
    return {
      risk: 'medium',
      description: '⚡ Средний риск — возможен конденсат при переносе из тепла в холод.'
    };
  }
  return {
    risk: 'low',
    description: '✅ Минимальный риск запотевания.'
  };
}

// Get humidity comfort level
function getHumidityComfort(humidity: number): string {
  if (humidity < 30) return '🌚 Очень сухо — возможно статическое электричество';
  if (humidity < 50) return '😌 Оптимальная влажность';
  if (humidity < 70) return '🌤️ Комфортно';
  if (humidity < 85) return '💦 Влажно';
  return '🌊 Очень влажно';
}

// Estimate AQI from weather conditions (approximation)
function estimateAQI(humidity: number, visibility: number, cloudCover: number): { aqi: number; category: string; description: string } {
  // This is an approximation - real AQI requires actual air quality sensors
  let aqi = 50; // Base good AQI
  
  // High humidity with low visibility often indicates haze/pollution
  if (visibility < 5000) {
    aqi += 50;
  } else if (visibility < 10000) {
    aqi += 25;
  }
  
  // High humidity can trap pollutants
  if (humidity > 80) {
    aqi += 20;
  }
  
  // Cap at reasonable values
  aqi = Math.min(aqi, 200);
  
  if (aqi <= 50) {
    return { aqi, category: 'Хорошее', description: 'Отличные условия для съёмки на улице' };
  } else if (aqi <= 100) {
    return { aqi, category: 'Умеренное', description: 'Приемлемое качество воздуха' };
  } else if (aqi <= 150) {
    return { aqi, category: 'Нездоровое для чувствительных', description: 'Возможна лёгкая дымка на снимках' };
  } else {
    return { aqi, category: 'Нездоровое', description: 'Дымка на горизонте, снижается контраст' };
  }
}

// Get visibility impact description
function getVisibilityImpact(visibility: number, humidity: number): string {
  if (visibility > 20000) {
    return '👁️ Отличная видимость — идеально для пейзажей';
  } else if (visibility > 10000) {
    return '👀 Хорошая видимость';
  } else if (visibility > 5000) {
    return '🌫️ Умеренная видимость — лёгкая дымка';
  } else if (visibility > 2000) {
    return '🌁 Слабый туман — снижен контраст';
  } else {
    return '☁️ Сильный туман — видимость ограничена';
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const temperature = parseFloat(searchParams.get('temp') || '15');
  const humidity = parseFloat(searchParams.get('humidity') || '50');
  const visibility = parseFloat(searchParams.get('visibility') || '10000');
  const cloudCover = parseFloat(searchParams.get('clouds') || '20');

  // Calculate dew point
  const dewPoint = calculateDewPoint(temperature, humidity);
  const dewPointDescription = getDewPointDescription(dewPoint, temperature);
  
  // Lens risk
  const { risk, description: lensRiskDescription } = assessLensRisk(dewPoint, temperature);
  
  // Humidity comfort
  const humidityComfort = getHumidityComfort(humidity);
  
  // AQI estimate
  const { aqi, category, description } = estimateAQI(humidity, visibility, cloudCover);
  
  // Visibility impact
  const visibilityImpact = getVisibilityImpact(visibility, humidity);
  
  // Recommendations
  const recommendations: string[] = [];
  
  if (risk === 'high') {
    recommendations.push('🧤 Используйте чехол для камеры, чтобы избежать конденсата');
    recommendations.push('🌡️ Дайте камере привыкнуть к температуре перед съёмкой');
  }
  
  if (humidity > 80) {
    recommendations.push('💧 Протирайте объектив мягкой тканью');
  }
  
  if (visibility < 5000) {
    recommendations.push('🏔️ Дымка на дальних планах — используйте для атмосферы');
  }
  
  if (aqi > 100) {
    recommendations.push('🌫️ Снимайте ближе к объекту для снижения влияния дымки');
  }
  
  if (humidity < 30) {
    recommendations.push('⚡ Осторожно со статическим электричеством при смене объективов');
  }

  const result: AirQualityData = {
    dewPoint: Math.round(dewPoint * 10) / 10,
    dewPointDescription,
    lensRisk: risk,
    lensRiskDescription,
    aqi,
    aqiCategory: category,
    aqiDescription: description,
    humidityComfort,
    visibilityImpact,
    recommendations
  };

  return NextResponse.json(result);
}
