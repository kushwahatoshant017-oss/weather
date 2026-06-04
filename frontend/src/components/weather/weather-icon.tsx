import { cn } from '@/lib/utils';
import {
  Sun,
  Moon,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudDrizzle,
  CloudFog,
  CloudSun,
  CloudMoon,
} from 'lucide-react';

interface WeatherIconProps {
  code: number;
  size?: number;
  className?: string;
}

export function WeatherIcon({ code, size = 24, className }: WeatherIconProps) {
  const icon = getWeatherIcon(code);
  const IconComponent = iconMap[icon];

  return (
    <IconComponent
      size={size}
      className={cn(iconColor(icon), className)}
    />
  );
}

type WeatherIconType =
  | 'sun'
  | 'moon'
  | 'cloud'
  | 'cloud-sun'
  | 'cloud-moon'
  | 'rain'
  | 'drizzle'
  | 'snow'
  | 'thunderstorm'
  | 'fog';

function getWeatherIcon(code: number): WeatherIconType {
  if (code === 800) return 'sun';
  if (code === 801) return 'cloud-sun';
  if (code === 802) return 'cloud-moon';
  if (code >= 803 && code <= 804) return 'cloud';
  if (code >= 300 && code < 400) return 'drizzle';
  if (code >= 500 && code < 600) return 'rain';
  if (code >= 600 && code < 700) return 'snow';
  if (code >= 200 && code < 300) return 'thunderstorm';
  if (code >= 700 && code < 800) return 'fog';
  return 'cloud';
}

const iconMap: Record<WeatherIconType, React.ComponentType<{ size?: number; className?: string }>> = {
  sun: Sun,
  moon: Moon,
  cloud: Cloud,
  'cloud-sun': CloudSun,
  'cloud-moon': CloudMoon,
  rain: CloudRain,
  drizzle: CloudDrizzle,
  snow: CloudSnow,
  thunderstorm: CloudLightning,
  fog: CloudFog,
};

function iconColor(type: WeatherIconType): string {
  switch (type) {
    case 'sun':
      return 'text-yellow-400';
    case 'moon':
      return 'text-blue-200';
    case 'cloud-sun':
      return 'text-yellow-400';
    case 'cloud-moon':
      return 'text-blue-200';
    case 'rain':
    case 'drizzle':
      return 'text-blue-400';
    case 'snow':
      return 'text-blue-100';
    case 'thunderstorm':
      return 'text-purple-400';
    case 'fog':
      return 'text-gray-400';
    default:
      return 'text-gray-300';
  }
}
