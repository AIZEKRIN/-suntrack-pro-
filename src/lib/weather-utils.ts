// Weather code descriptions based on WMO interpretation
// https://open-meteo.com/en/docs

export interface WeatherInfo {
  description: string;
  icon: string;
  iconType: 'clear' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'thunderstorm';
}

export function getWeatherInfo(code: number, isDay: boolean = true): WeatherInfo {
  const weatherMap: Record<number, WeatherInfo> = {
    0: { description: 'Ясно', icon: isDay ? '☀️' : '🌙', iconType: 'clear' },
    1: { description: 'Преимущественно ясно', icon: isDay ? '🌤️' : '🌙', iconType: 'clear' },
    2: { description: 'Переменная облачность', icon: '⛅', iconType: 'cloudy' },
    3: { description: 'Пасмурно', icon: '☁️', iconType: 'cloudy' },
    45: { description: 'Туман', icon: '🌫️', iconType: 'fog' },
    48: { description: 'Изморозь', icon: '🌫️', iconType: 'fog' },
    51: { description: 'Лёгкая морось', icon: '🌧️', iconType: 'drizzle' },
    53: { description: 'Умеренная морось', icon: '🌧️', iconType: 'drizzle' },
    55: { description: 'Сильная морось', icon: '🌧️', iconType: 'drizzle' },
    56: { description: 'Ледяная морось', icon: '🌨️', iconType: 'drizzle' },
    57: { description: 'Сильная ледяная морось', icon: '🌨️', iconType: 'drizzle' },
    61: { description: 'Небольшой дождь', icon: '🌧️', iconType: 'rain' },
    63: { description: 'Умеренный дождь', icon: '🌧️', iconType: 'rain' },
    65: { description: 'Сильный дождь', icon: '🌧️', iconType: 'rain' },
    66: { description: 'Ледяной дождь', icon: '🌨️', iconType: 'rain' },
    67: { description: 'Сильный ледяной дождь', icon: '🌨️', iconType: 'rain' },
    71: { description: 'Небольшой снег', icon: '🌨️', iconType: 'snow' },
    73: { description: 'Умеренный снег', icon: '🌨️', iconType: 'snow' },
    75: { description: 'Сильный снег', icon: '❄️', iconType: 'snow' },
    77: { description: 'Снежные зёрна', icon: '🌨️', iconType: 'snow' },
    80: { description: 'Небольшие ливни', icon: '🌦️', iconType: 'rain' },
    81: { description: 'Умеренные ливни', icon: '🌧️', iconType: 'rain' },
    82: { description: 'Сильные ливни', icon: '⛈️', iconType: 'rain' },
    85: { description: 'Небольшие снегопады', icon: '🌨️', iconType: 'snow' },
    86: { description: 'Сильные снегопады', icon: '❄️', iconType: 'snow' },
    95: { description: 'Гроза', icon: '⛈️', iconType: 'thunderstorm' },
    96: { description: 'Гроза с градом', icon: '⛈️', iconType: 'thunderstorm' },
    99: { description: 'Сильная гроза с градом', icon: '⛈️', iconType: 'thunderstorm' }
  };

  return weatherMap[code] || { description: 'Неизвестно', icon: '❓', iconType: 'cloudy' };
}

// Wind direction from degrees to text
export function getWindDirection(degrees: number): string {
  const directions = ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
}

// Format time from ISO string
export function formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

// Get UV index description
export function getUVIndexDescription(uvIndex: number): { level: string; color: string; advice: string } {
  if (uvIndex <= 2) {
    return { level: 'Низкий', color: 'text-green-500', advice: 'Безопасно для съёмки' };
  } else if (uvIndex <= 5) {
    return { level: 'Умеренный', color: 'text-yellow-500', advice: 'Рекомендуется защита' };
  } else if (uvIndex <= 7) {
    return { level: 'Высокий', color: 'text-orange-500', advice: 'Необходима защита' };
  } else if (uvIndex <= 10) {
    return { level: 'Очень высокий', color: 'text-red-500', advice: 'Избегайте долгого пребывания на солнце' };
  }
  return { level: 'Экстремальный', color: 'text-purple-500', advice: 'Избегайте солнца' };
}

// Get cloud cover description for photographers
export function getCloudCoverAdvice(cloudCover: number): { description: string; photoAdvice: string } {
  if (cloudCover <= 10) {
    return { 
      description: 'Ясное небо', 
      photoAdvice: 'Отлично для пейзажей. Используйте отражатели для портретов.' 
    };
  } else if (cloudCover <= 30) {
    return { 
      description: 'Небольшая облачность', 
      photoAdvice: 'Хорошее освещение. Облака добавят интереса на фото.' 
    };
  } else if (cloudCover <= 70) {
    return { 
      description: 'Переменная облачность', 
      photoAdvice: 'Мягкое рассеянное освещение. Идеально для портретов.' 
    };
  } else if (cloudCover <= 90) {
    return { 
      description: 'Значительная облачность', 
      photoAdvice: 'Очень мягкий свет. Подходит для нюдовых тонов.' 
    };
  }
  return { 
    description: 'Пасмурно', 
    photoAdvice: 'Равномерный мягкий свет. Используйте вспышку для акцента.' 
  };
}
