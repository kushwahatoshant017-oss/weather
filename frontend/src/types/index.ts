export interface CurrentWeather {
  location: string;
  country: string;
  lat: number;
  lon: number;
  temperature: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDeg: number;
  clouds: number;
  visibility: number;
  uvIndex: number;
  sunrise: number;
  sunset: number;
  description: string;
  icon: string;
  code: number;
  precipitation?: number;
  date: string;
}

export interface HourlyForecast {
  dt: number;
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDeg: number;
  clouds: number;
  visibility: number;
  description: string;
  icon: string;
  code: number;
  precipitation: number;
}

export interface DailyForecast {
  dt: number;
  temperature: {
    morn: number;
    day: number;
    eve: number;
    night: number;
    min: number;
    max: number;
  };
  feelsLike: {
    morn: number;
    day: number;
    eve: number;
    night: number;
  };
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDeg: number;
  clouds: number;
  sunrise: number;
  sunset: number;
  description: string;
  icon: string;
  code: number;
  precipitation: number;
  uvIndex: number;
}

export interface AQIData {
  aqi: number;
  pm25: number;
  pm10: number;
  o3: number;
  no2: number;
  so2: number;
  co: number;
}

export interface CityResult {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  state?: string;
  latitude: number;
  longitude: number;
}

export interface MapMarker {
  lat: number;
  lng: number;
  name: string;
  temp: number;
  icon?: string;
}

export type WeatherUnit = 'metric' | 'imperial';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'USER';
  avatarUrl?: string;
  isEmailVerified?: boolean;
  isActive?: boolean;
  unitSystem?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface WeatherState {
  current: CurrentWeather | null;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  aqi: AQIData | null;
  loading: boolean;
  error: string | null;
  selectedLocation: {
    lat: number;
    lon: number;
    name?: string;
  };
}

export interface ThemeState {
  mode: 'light' | 'dark';
}

export type AuthMode = 'login' | 'register';
