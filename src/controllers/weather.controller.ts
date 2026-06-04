import { Request, Response } from 'express';
import { weatherService } from '@services/weather.service';
import { sendSuccess } from '@utils/response';
import { asyncHandler } from '@middleware/errorHandler';

function mapCurrentWeather(data: any) {
  const sunrise = data.sunrise instanceof Date ? data.sunrise.getTime() : typeof data.sunrise === 'number' ? data.sunrise : Date.now();
  const sunset = data.sunset instanceof Date ? data.sunset.getTime() : typeof data.sunset === 'number' ? data.sunset : Date.now();
  const fetchedAt = data.fetchedAt instanceof Date ? data.fetchedAt.toISOString() : String(data.fetchedAt ?? new Date().toISOString());
  return {
    location: data.locationName || 'Unknown',
    country: '',
    lat: data.latitude,
    lon: data.longitude,
    temperature: data.temperature,
    feelsLike: data.feelsLike,
    tempMin: data.tempMin ?? data.temperature,
    tempMax: data.tempMax ?? data.temperature,
    humidity: data.humidity,
    pressure: data.pressure,
    windSpeed: data.windSpeed,
    windDeg: data.windDeg,
    clouds: data.clouds ?? 0,
    visibility: data.visibility ?? 10000,
    uvIndex: data.uvIndex ?? 0,
    sunrise,
    sunset,
    description: data.weatherDesc || '',
    icon: data.weatherIcon || '01d',
    code: data.weatherCode ?? 0,
    precipitation: data.precipitation ?? 0,
    date: fetchedAt,
  };
}

function mapHourlyEntry(entry: any) {
  return {
    dt: entry.time ? new Date(entry.time).getTime() / 1000 : 0,
    temperature: entry.temperature,
    feelsLike: entry.feelsLike,
    humidity: entry.humidity ?? 0,
    pressure: entry.pressure ?? 0,
    windSpeed: entry.windSpeed,
    windDeg: entry.windDirection ?? 0,
    clouds: entry.clouds ?? 0,
    visibility: entry.visibility ?? 10000,
    description: entry.weatherDesc ?? '',
    icon: entry.weatherIcon ?? '01d',
    code: entry.weatherCode ?? 0,
    precipitation: entry.precipitation ?? 0,
  };
}

function mapDailyEntry(entry: any) {
  const sunrise = typeof entry.sunrise === 'string' ? new Date(entry.sunrise).getTime() / 1000 : entry.sunrise ?? 0;
  const sunset = typeof entry.sunset === 'string' ? new Date(entry.sunset).getTime() / 1000 : entry.sunset ?? 0;
  return {
    dt: entry.date ? new Date(entry.date).getTime() / 1000 : 0,
    temperature: {
      morn: entry.apparentTempMin ?? entry.tempMin,
      day: entry.tempMax,
      eve: entry.apparentTempMax ?? entry.tempMax,
      night: entry.apparentTempMin ?? entry.tempMin,
      min: entry.tempMin,
      max: entry.tempMax,
    },
    feelsLike: {
      morn: entry.apparentTempMin ?? entry.tempMin,
      day: entry.tempMax,
      eve: entry.apparentTempMax ?? entry.tempMax,
      night: entry.apparentTempMin ?? entry.tempMin,
    },
    humidity: entry.humidity ?? 0,
    pressure: entry.pressure ?? 0,
    windSpeed: entry.windSpeedMax ?? 0,
    windDeg: entry.windDeg ?? 0,
    clouds: entry.clouds ?? 0,
    sunrise,
    sunset,
    description: entry.weatherDesc ?? '',
    icon: entry.weatherIcon ?? '01d',
    code: entry.weatherCode ?? 0,
    precipitation: entry.precipitationSum ?? entry.precipitation ?? 0,
    uvIndex: entry.uvIndexMax ?? 0,
  };
}

export const getCurrentWeather = asyncHandler(async (req: Request, res: Response) => {
  const { lat, lon, units } = req.query;
  const result = await weatherService.getCurrentWeather(
    Number(lat),
    Number(lon),
    (units as 'metric' | 'imperial') || 'metric'
  );
  sendSuccess(res, mapCurrentWeather(result), 'Current weather data retrieved');
});

export const getHourlyWeather = asyncHandler(async (req: Request, res: Response) => {
  const { lat, lon, hours, units } = req.query;
  const result = await weatherService.getHourlyForecast(
    Number(lat),
    Number(lon),
    Number(hours) || 48,
    (units as 'metric' | 'imperial') || 'metric'
  );
  const hourly = (result.hourly ?? []).map(mapHourlyEntry);
  sendSuccess(res, hourly, 'Hourly forecast data retrieved');
});

export const getDailyWeather = asyncHandler(async (req: Request, res: Response) => {
  const { lat, lon, days, units } = req.query;
  const result = await weatherService.getDailyForecast(
    Number(lat),
    Number(lon),
    Number(days) || 7,
    (units as 'metric' | 'imperial') || 'metric'
  );
  const daily = (result.daily ?? []).map(mapDailyEntry);
  sendSuccess(res, daily, 'Daily forecast data retrieved');
});

export const getWeatherHistory = asyncHandler(async (req: Request, res: Response) => {
  const { lat, lon, startDate, endDate, units } = req.query;
  const result = await weatherService.getWeatherHistory(
    Number(lat),
    Number(lon),
    startDate as string,
    endDate as string,
    (units as 'metric' | 'imperial') || 'metric'
  );
  sendSuccess(res, result, 'Historical weather data retrieved');
});
