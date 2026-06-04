export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export const WEATHER_CACHE_TIME = 5 * 60 * 1000;

export const AQI_REFRESH_INTERVAL = 30 * 60 * 1000;

export const DEFAULT_LOCATION = {
  lat: 51.5074,
  lon: -0.1278,
  name: 'London',
  country: 'GB',
};

export const AQI_LEVELS = [
  { min: 0, max: 50, level: 'Good', color: 'text-green-500', bg: 'bg-green-500/20' },
  { min: 51, max: 100, level: 'Moderate', color: 'text-yellow-500', bg: 'bg-yellow-500/20' },
  { min: 101, max: 150, level: 'Unhealthy for Sensitive Groups', color: 'text-orange-500', bg: 'bg-orange-500/20' },
  { min: 151, max: 200, level: 'Unhealthy', color: 'text-red-500', bg: 'bg-red-500/20' },
  { min: 201, max: 300, level: 'Very Unhealthy', color: 'text-purple-500', bg: 'bg-purple-500/20' },
  { min: 301, max: 500, level: 'Hazardous', color: 'text-rose-600', bg: 'bg-rose-600/20' },
];

export const WEATHER_CONDITIONS: Record<number, { label: string; icon: string }> = {
  0: { label: 'Clear sky', icon: 'Sun' },
  1: { label: 'Mainly clear', icon: 'Sun' },
  2: { label: 'Partly cloudy', icon: 'CloudSun' },
  3: { label: 'Overcast', icon: 'Cloud' },
  45: { label: 'Foggy', icon: 'CloudFog' },
  48: { label: 'Depositing rime fog', icon: 'CloudFog' },
  51: { label: 'Light drizzle', icon: 'CloudDrizzle' },
  53: { label: 'Moderate drizzle', icon: 'CloudDrizzle' },
  55: { label: 'Dense drizzle', icon: 'CloudDrizzle' },
  56: { label: 'Light freezing drizzle', icon: 'CloudDrizzle' },
  57: { label: 'Dense freezing drizzle', icon: 'CloudDrizzle' },
  61: { label: 'Slight rain', icon: 'CloudRain' },
  63: { label: 'Moderate rain', icon: 'CloudRain' },
  65: { label: 'Heavy rain', icon: 'CloudRain' },
  66: { label: 'Light freezing rain', icon: 'CloudRain' },
  67: { label: 'Heavy freezing rain', icon: 'CloudRain' },
  71: { label: 'Slight snow', icon: 'CloudSnow' },
  73: { label: 'Moderate snow', icon: 'CloudSnow' },
  75: { label: 'Heavy snow', icon: 'CloudSnow' },
  77: { label: 'Snow grains', icon: 'CloudSnow' },
  80: { label: 'Slight rain showers', icon: 'CloudRain' },
  81: { label: 'Moderate rain showers', icon: 'CloudRain' },
  82: { label: 'Violent rain showers', icon: 'CloudRain' },
  85: { label: 'Slight snow showers', icon: 'CloudSnow' },
  86: { label: 'Heavy snow showers', icon: 'CloudSnow' },
  95: { label: 'Thunderstorm', icon: 'CloudLightning' },
  96: { label: 'Thunderstorm with slight hail', icon: 'CloudLightning' },
  99: { label: 'Thunderstorm with heavy hail', icon: 'CloudLightning' },
};

export const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Hourly Forecast', href: '/dashboard/hourly', icon: 'Clock' },
  { label: '7-Day Forecast', href: '/dashboard/daily', icon: 'CalendarDays' },
  { label: 'Air Quality', href: '/dashboard/air-quality', icon: 'Wind' },
  { label: 'Weather Alerts', href: '/dashboard/alerts', icon: 'AlertTriangle' },
  { label: 'Favorites', href: '/dashboard/favorites', icon: 'Heart' },
  { label: 'Settings', href: '/dashboard/settings', icon: 'Settings' },
];

export const UNIT_OPTIONS = [
  { value: 'metric', label: 'Metric (°C, km/h)' },
  { value: 'imperial', label: 'Imperial (°F, mph)' },
];

export const SEVERITY_COLORS: Record<string, string> = {
  minor: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30',
  moderate: 'bg-orange-500/20 text-orange-500 border-orange-500/30',
  severe: 'bg-red-500/20 text-red-500 border-red-500/30',
  extreme: 'bg-purple-500/20 text-purple-500 border-purple-500/30',
};

export const ALERT_TYPES = [
  'thunderstorm',
  'flood',
  'heatwave',
  'coldwave',
  'hurricane',
  'tornado',
  'blizzard',
  'fog',
  'airquality',
  'other',
];

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  USER: 'USER',
} as const;
