import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, parseISO } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTemperature(
  temp: number,
  unit: 'metric' | 'imperial' = 'metric'
): string {
  if (unit === 'imperial') {
    return `${Math.round(temp)}°F`;
  }
  return `${Math.round(temp)}°C`;
}

export function formatDate(
  date: string | Date,
  formatStr: string = 'MMM d, yyyy'
): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, formatStr);
}

export function formatRelativeTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(dateObj, { addSuffix: true });
}

export function getWeatherIconUrl(code: number): string {
  return `https://openweathermap.org/img/wn/${code}@2x.png`;
}

export function getWindDirection(degrees: number): string {
  const directions = [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW',
  ];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
}

export function getUVIndexLabel(index: number): {
  label: string;
  color: string;
} {
  if (index <= 2) return { label: 'Low', color: 'text-green-500' };
  if (index <= 5) return { label: 'Moderate', color: 'text-yellow-500' };
  if (index <= 7) return { label: 'High', color: 'text-orange-500' };
  if (index <= 10) return { label: 'Very High', color: 'text-red-500' };
  return { label: 'Extreme', color: 'text-purple-500' };
}

export function getAQILevel(aqi: number): {
  level: string;
  color: string;
  description: string;
} {
  if (aqi === 1)
    return {
      level: 'Good',
      color: 'text-green-500',
      description: 'Air quality is satisfactory',
    };
  if (aqi === 2)
    return {
      level: 'Fair',
      color: 'text-yellow-500',
      description: 'Air quality is acceptable',
    };
  if (aqi === 3)
    return {
      level: 'Moderate',
      color: 'text-orange-500',
      description: 'May cause health concern for sensitive groups',
    };
  if (aqi === 4)
    return {
      level: 'Poor',
      color: 'text-red-500',
      description: 'Health risk for everyone',
    };
  return {
    level: 'Very Poor',
    color: 'text-purple-500',
    description: 'Health warning of emergency conditions',
  };
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
}

export function calculateAverage(arr: number[]): number {
  if (arr.length === 0) return 0;
  return arr.reduce((sum, val) => sum + val, 0) / arr.length;
}

export function getWindSpeedUnit(unit: 'metric' | 'imperial'): string {
  return unit === 'metric' ? 'km/h' : 'mph';
}

export function convertWindSpeed(
  speed: number,
  from: 'metric' | 'imperial' = 'metric'
): number {
  if (from === 'imperial') {
    return Math.round(speed * 2.237);
  }
  return Math.round(speed * 3.6);
}

export function getTimeFromTimestamp(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  return format(date, 'HH:mm');
}

export function capitalizeFirst(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}
