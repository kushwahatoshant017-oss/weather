import config from '@config/index';
import { weatherRepository } from '@repositories/weather.repository';
import redisClient from '@database/redis';
import { ApiError } from '@utils/apiError';
import { fetchWithRetry } from '@utils/httpClient';
import logger from '@utils/logger';

interface CircuitState {
  failures: number;
  lastFailure: number;
  halfOpenTry: boolean;
}

export class WeatherService {
  private readonly CACHE_TTL = 300;
  private readonly FORECAST_CACHE_TTL = 600;
  private readonly PROVIDER_TIMEOUT = 8000;

  private circuitStates: Map<string, CircuitState> = new Map();
  private probeInFlight: Set<string> = new Set();
  private readonly CIRCUIT_THRESHOLD = 3;
  private readonly CIRCUIT_RESET_MS = 30000;
  private readonly CIRCUIT_DECAY_MS = 60000;

  private isCircuitOpen(provider: string): boolean {
    const state = this.circuitStates.get(provider);
    if (!state) return false;

    if (state.failures >= this.CIRCUIT_THRESHOLD) {
      const elapsed = Date.now() - state.lastFailure;
      if (elapsed > this.CIRCUIT_RESET_MS) {
        if (!this.probeInFlight.has(provider)) {
          this.probeInFlight.add(provider);
          return false;
        }
        this.circuitStates.delete(provider);
        this.probeInFlight.delete(provider);
        return false;
      }
      return true;
    }

    if (state.failures > 0 && Date.now() - state.lastFailure > this.CIRCUIT_DECAY_MS) {
      this.circuitStates.delete(provider);
      return false;
    }

    return false;
  }

  private recordFailure(provider: string): void {
    this.probeInFlight.delete(provider);
    const state = this.circuitStates.get(provider) || { failures: 0, lastFailure: 0, halfOpenTry: false };
    state.failures += 1;
    state.lastFailure = Date.now();
    state.halfOpenTry = false;
    this.circuitStates.set(provider, state);
  }

  private recordSuccess(provider: string): void {
    this.probeInFlight.delete(provider);
    const state = this.circuitStates.get(provider);
    if (state && state.failures > 0) {
      state.failures = Math.max(0, state.failures - 1);
      state.halfOpenTry = false;
      if (state.failures === 0) {
        this.circuitStates.delete(provider);
      }
    }
  }

  private providerPriority: Array<{ name: string; key: string }> = [
    { name: 'Open-Meteo', key: 'openmeteo' },
    { name: 'WeatherAPI', key: 'weatherapi' },
    { name: 'OpenWeatherMap', key: 'openweathermap' },
  ];

  private async fetchWithFallback<T>(
    providerFns: Map<string, () => Promise<T>>,
    context: string
  ): Promise<T> {
    const errors: string[] = [];

    for (const { name, key } of this.providerPriority) {
      const fn = providerFns.get(key);
      if (!fn) continue;

      if (this.isCircuitOpen(key)) {
        errors.push(`${name}: circuit breaker open`);
        continue;
      }

      try {
        const result = await fn();
        this.recordSuccess(key);
        return result;
      } catch (error: any) {
        this.recordFailure(key);
        const msg = error?.message || 'Unknown error';
        errors.push(`${name}: ${msg}`);
        logger.warn(`${name} failed for ${context}`, { error: msg });
      }
    }

    logger.error(`All weather providers failed for ${context}`, { errors: errors.join('; ') });
    throw ApiError.internal(`Failed to fetch ${context}. All providers unavailable.`);
  }

  async getCurrentWeather(lat: number, lon: number, units: 'metric' | 'imperial' = 'metric') {
    const cacheKey = `weather:current:${lat}:${lon}:${units}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) return cached;

    const providerFns = new Map<string, () => Promise<any>>();
    providerFns.set('openmeteo', () => this.fetchCurrentFromOpenMeteo(lat, lon, units));
    if (config.weather.weatherapiKey) {
      providerFns.set('weatherapi', () => this.fetchFromWeatherAPI(lat, lon, units));
    }
    if (config.weather.openweathermapApiKey) {
      providerFns.set('openweathermap', () => this.fetchFromOpenWeatherMap(lat, lon, units));
    }

    const result = await this.fetchWithFallback(providerFns, 'current weather');
    await redisClient.set(cacheKey, result, this.CACHE_TTL);

    try {
      await weatherRepository.create(result);
    } catch (error) {
      logger.error('Failed to persist weather data', { error, lat, lon });
    }

    return result;
  }

  async getHourlyForecast(lat: number, lon: number, hours: number, units: 'metric' | 'imperial' = 'metric') {
    const cacheKey = `weather:hourly:${lat}:${lon}:${hours}:${units}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) return cached;

    const providerFns = new Map<string, () => Promise<any>>();
    providerFns.set('openmeteo', () => this.fetchHourlyFromOpenMeteo(lat, lon, hours, units));
    if (config.weather.weatherapiKey) {
      providerFns.set('weatherapi', () => this.fetchHourlyFromWeatherAPI(lat, lon, hours, units));
    }
    if (config.weather.openweathermapApiKey) {
      providerFns.set('openweathermap', () => this.fetchHourlyFromOpenWeatherMap(lat, lon, hours, units));
    }

    const result = await this.fetchWithFallback(providerFns, 'hourly forecast');
    await redisClient.set(cacheKey, result, this.FORECAST_CACHE_TTL);
    return result;
  }

  async getDailyForecast(lat: number, lon: number, days: number, units: 'metric' | 'imperial' = 'metric') {
    const cacheKey = `weather:daily:${lat}:${lon}:${days}:${units}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) return cached;

    const providerFns = new Map<string, () => Promise<any>>();
    providerFns.set('openmeteo', () => this.fetchDailyFromOpenMeteo(lat, lon, days, units));
    if (config.weather.weatherapiKey) {
      providerFns.set('weatherapi', () => this.fetchDailyFromWeatherAPI(lat, lon, days, units));
    }
    if (config.weather.openweathermapApiKey) {
      providerFns.set('openweathermap', () => this.fetchDailyFromOpenWeatherMap(lat, lon, days, units));
    }

    const result = await this.fetchWithFallback(providerFns, 'daily forecast');
    await redisClient.set(cacheKey, result, this.FORECAST_CACHE_TTL);
    return result;
  }

  async getWeatherHistory(lat: number, lon: number, startDate: string, endDate: string, units: 'metric' | 'imperial' = 'metric') {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end.getTime() - start.getTime() > 30 * 24 * 60 * 60 * 1000) {
      throw ApiError.badRequest('Date range must not exceed 30 days');
    }

    const dbResults = await weatherRepository.findHistory(lat, lon, start, end);
    if (dbResults.length > 0) {
      return dbResults;
    }

    const providerFns = new Map<string, () => Promise<any>>();
    providerFns.set('openmeteo', () => this.fetchHistoryFromOpenMeteo(lat, lon, startDate, endDate, units));

    return await this.fetchWithFallback(providerFns, 'weather history');
  }

  private readonly weatherCodeMap: Record<number, { main: string; desc: string; icon: string }> = {
    0: { main: 'Clear', desc: 'Clear sky', icon: '01d' },
    1: { main: 'Clear', desc: 'Mainly clear', icon: '01d' },
    2: { main: 'Clouds', desc: 'Partly cloudy', icon: '02d' },
    3: { main: 'Clouds', desc: 'Overcast', icon: '04d' },
    45: { main: 'Fog', desc: 'Foggy', icon: '50d' },
    48: { main: 'Fog', desc: 'Depositing rime fog', icon: '50d' },
    51: { main: 'Drizzle', desc: 'Light drizzle', icon: '09d' },
    53: { main: 'Drizzle', desc: 'Moderate drizzle', icon: '09d' },
    55: { main: 'Drizzle', desc: 'Dense drizzle', icon: '09d' },
    56: { main: 'Drizzle', desc: 'Light freezing drizzle', icon: '09d' },
    57: { main: 'Drizzle', desc: 'Dense freezing drizzle', icon: '09d' },
    61: { main: 'Rain', desc: 'Slight rain', icon: '10d' },
    63: { main: 'Rain', desc: 'Moderate rain', icon: '10d' },
    65: { main: 'Rain', desc: 'Heavy rain', icon: '10d' },
    66: { main: 'Rain', desc: 'Light freezing rain', icon: '10d' },
    67: { main: 'Rain', desc: 'Heavy freezing rain', icon: '10d' },
    71: { main: 'Snow', desc: 'Slight snow fall', icon: '13d' },
    73: { main: 'Snow', desc: 'Moderate snow fall', icon: '13d' },
    75: { main: 'Snow', desc: 'Heavy snow fall', icon: '13d' },
    77: { main: 'Snow', desc: 'Snow grains', icon: '13d' },
    80: { main: 'Rain', desc: 'Slight rain showers', icon: '09d' },
    81: { main: 'Rain', desc: 'Moderate rain showers', icon: '09d' },
    82: { main: 'Rain', desc: 'Violent rain showers', icon: '09d' },
    85: { main: 'Snow', desc: 'Slight snow showers', icon: '13d' },
    86: { main: 'Snow', desc: 'Heavy snow showers', icon: '13d' },
    95: { main: 'Thunderstorm', desc: 'Thunderstorm', icon: '11d' },
    96: { main: 'Thunderstorm', desc: 'Thunderstorm with slight hail', icon: '11d' },
    99: { main: 'Thunderstorm', desc: 'Thunderstorm with heavy hail', icon: '11d' },
  };

  private async fetchCurrentFromOpenMeteo(lat: number, lon: number, units: 'metric' | 'imperial'): Promise<any> {
    const tempUnit = units === 'imperial' ? 'fahrenheit' : 'celsius';
    const speedUnit = units === 'imperial' ? 'mph' : 'kmh';

    const url = `${config.weather.openMeteoBaseUrl}/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index&temperature_unit=${tempUnit}&wind_speed_unit=${speedUnit}`;

    const response = await fetchWithRetry(url,
      { headers: { 'User-Agent': 'WeatherSphere/1.0' } },
      { timeout: this.PROVIDER_TIMEOUT, retries: 1, retryOnStatus: [429, 500, 502, 503, 504] }
    );
    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.reason || `Open-Meteo API error (${response.status})`);
    }

    return this.mapOpenMeteoCurrent(data, lat, lon, units);
  }

  private async fetchFromWeatherAPI(lat: number, lon: number, units: 'metric' | 'imperial'): Promise<any> {
    const q = `${lat},${lon}`;
    const url = `https://api.weatherapi.com/v1/current.json?key=${config.weather.weatherapiKey}&q=${q}&aqi=yes`;

    const response = await fetchWithRetry(url, {}, { timeout: this.PROVIDER_TIMEOUT, retries: 1, retryOnStatus: [429, 500, 502, 503, 504] });
    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || `WeatherAPI error (${response.status})`);
    }

    const current = data.current;
    return {
      latitude: lat,
      longitude: lon,
      locationName: data.location?.name || 'Unknown',
      temperature: units === 'imperial' ? current.temp_f : current.temp_c,
      feelsLike: units === 'imperial' ? current.feelslike_f : current.feelslike_c,
      tempMin: units === 'imperial' ? current.temp_f : current.temp_c,
      tempMax: units === 'imperial' ? current.temp_f : current.temp_c,
      pressure: current.pressure_mb,
      humidity: current.humidity,
      windSpeed: units === 'imperial' ? current.wind_mph : current.wind_kph,
      windDeg: current.wind_degree,
      windGust: units === 'imperial' ? current.gust_mph : current.gust_kph,
      clouds: current.cloud,
      visibility: current.vis_km * 1000,
      weatherMain: current.condition?.text?.split(' ')[0] || 'Unknown',
      weatherDesc: current.condition?.text || 'Unknown',
      weatherIcon: current.condition?.icon?.replace('//cdn.weatherapi.com', '') || '01d',
      weatherCode: this.mapWeatherAPIConditionToCode(current.condition?.text || ''),
      uvIndex: current.uv,
      precipitation: current.precip_mm,
      sunrise: new Date(),
      sunset: new Date(),
      fetchedFrom: 'WeatherAPI',
      fetchedAt: new Date(),
    };
  }

  private async fetchFromOpenWeatherMap(lat: number, lon: number, units: 'metric' | 'imperial'): Promise<any> {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${config.weather.openweathermapApiKey}&units=${units}`;

    const response = await fetchWithRetry(url, {}, { timeout: this.PROVIDER_TIMEOUT, retries: 1, retryOnStatus: [429, 500, 502, 503, 504] });
    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `OpenWeatherMap API error (${response.status})`);
    }

    return {
      latitude: lat,
      longitude: lon,
      locationName: data.name,
      temperature: data.main.temp,
      feelsLike: data.main.feels_like,
      tempMin: data.main.temp_min,
      tempMax: data.main.temp_max,
      pressure: data.main.pressure,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      windDeg: data.wind.deg,
      windGust: data.wind.gust,
      clouds: data.clouds.all,
      visibility: data.visibility,
      weatherMain: data.weather[0].main,
      weatherDesc: data.weather[0].description,
      weatherIcon: data.weather[0].icon,
      weatherCode: data.weather[0].id,
      rain1h: data.rain?.['1h'],
      snow1h: data.snow?.['1h'],
      sunrise: new Date(data.sys.sunrise * 1000),
      sunset: new Date(data.sys.sunset * 1000),
      fetchedFrom: 'OpenWeatherMap',
      fetchedAt: new Date(),
    };
  }

  private mapOpenMeteoCurrent(data: any, lat: number, lon: number, _units: 'metric' | 'imperial'): any {
    if (!data?.current) {
      throw new Error('Open-Meteo response missing current data');
    }
    const current = data.current;

    const weather = this.weatherCodeMap[current.weather_code] || { main: 'Unknown', desc: 'Unknown', icon: '01d' };

    return {
      latitude: lat,
      longitude: lon,
      locationName: data.timezone || 'Unknown',
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      pressure: 0,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      windDeg: current.wind_direction_10m,
      windGust: current.wind_gusts_10m,
      clouds: 0,
      visibility: 10000,
      weatherMain: weather.main,
      weatherDesc: weather.desc,
      weatherIcon: weather.icon,
      weatherCode: current.weather_code,
      uvIndex: current.uv_index,
      precipitation: current.precipitation,
      sunrise: new Date(),
      sunset: new Date(),
      fetchedFrom: 'Open-Meteo',
      fetchedAt: new Date(),
    };
  }

  private async fetchHourlyFromOpenMeteo(lat: number, lon: number, hours: number, units: 'metric' | 'imperial'): Promise<any> {
    const tempUnit = units === 'imperial' ? 'fahrenheit' : 'celsius';
    const speedUnit = units === 'imperial' ? 'mph' : 'kmh';

    const url = `${config.weather.openMeteoBaseUrl}/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,relative_humidity_2m&forecast_hours=${hours}&temperature_unit=${tempUnit}&wind_speed_unit=${speedUnit}`;

    const response = await fetchWithRetry(url,
      { headers: { 'User-Agent': 'WeatherSphere/1.0' } },
      { timeout: this.PROVIDER_TIMEOUT, retries: 1, retryOnStatus: [429, 500, 502, 503, 504] }
    );
    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.reason || `Open-Meteo API error (${response.status})`);
    }

    if (!data?.hourly) {
      throw new Error('Open-Meteo response missing hourly data');
    }

    return {
      latitude: lat,
      longitude: lon,
      timezone: data.timezone,
      hourly: this.formatHourlyData(data.hourly),
      fetchedFrom: 'Open-Meteo',
      fetchedAt: new Date(),
    };
  }

  private async fetchHourlyFromWeatherAPI(lat: number, lon: number, hours: number, units: 'metric' | 'imperial'): Promise<any> {
    const days = Math.ceil(hours / 24);
    const q = `${lat},${lon}`;
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${config.weather.weatherapiKey}&q=${q}&days=${Math.min(days, 3)}&aqi=no`;

    const response = await fetchWithRetry(url, {}, { timeout: this.PROVIDER_TIMEOUT, retries: 1, retryOnStatus: [429, 500, 502, 503, 504] });
    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || `WeatherAPI error (${response.status})`);
    }

    const hourlyEntries: any[] = [];
    const now = new Date();
    const limitMs = hours * 60 * 60 * 1000;

    for (const forecastDay of data.forecast?.forecastday || []) {
      for (const hour of forecastDay.hour || []) {
        const hourTime = new Date(hour.time);
        if (hourTime.getTime() - now.getTime() <= limitMs && hourTime >= now) {
          const weatherCode = this.mapWeatherAPIConditionToCode(hour.condition?.text || '');
          const wc = this.weatherCodeMap[weatherCode] || { main: 'Unknown', desc: 'Unknown', icon: '01d' };
          hourlyEntries.push({
            time: hour.time,
            temperature: units === 'imperial' ? hour.temp_f : hour.temp_c,
            feelsLike: units === 'imperial' ? hour.feelslike_f : hour.feelslike_c,
            precipitationProb: hour.chance_of_rain,
            precipitation: hour.precip_mm,
            weatherCode,
            weatherMain: wc.main,
            weatherDesc: wc.desc,
            weatherIcon: wc.icon,
            windSpeed: units === 'imperial' ? hour.wind_mph : hour.wind_kph,
            windDirection: hour.wind_degree,
            windGusts: units === 'imperial' ? hour.gust_mph : hour.gust_kph,
            uvIndex: hour.uv,
            humidity: hour.humidity,
            pressure: hour.pressure_mb ?? 0,
            clouds: hour.cloud ?? 0,
            visibility: hour.vis_km ? hour.vis_km * 1000 : 10000,
          });
        }
      }
    }

    return {
      latitude: lat,
      longitude: lon,
      timezone: data.location?.tz_id || 'Unknown',
      hourly: hourlyEntries.slice(0, hours),
      fetchedFrom: 'WeatherAPI',
      fetchedAt: new Date(),
    };
  }

  private async fetchHourlyFromOpenWeatherMap(lat: number, lon: number, hours: number, units: 'metric' | 'imperial'): Promise<any> {
    const cnt = Math.min(hours, 96);
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${config.weather.openweathermapApiKey}&units=${units}&cnt=${cnt}`;

    const response = await fetchWithRetry(url, {}, { timeout: this.PROVIDER_TIMEOUT, retries: 1, retryOnStatus: [429, 500, 502, 503, 504] });
    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `OpenWeatherMap API error (${response.status})`);
    }

    const hourlyEntries = (data.list || []).map((item: any) => {
      const weatherCode = item.weather[0].id;
      const weatherMain = item.weather[0].main;
      return {
        time: item.dt_txt,
        temperature: item.main.temp,
        feelsLike: item.main.feels_like,
        precipitationProb: item.pop ? item.pop * 100 : 0,
        precipitation: item.rain?.['3h'] || 0,
        weatherCode,
        weatherMain: weatherMain || 'Unknown',
        weatherDesc: item.weather[0].description || '',
        weatherIcon: item.weather[0].icon || '01d',
        windSpeed: item.wind.speed,
        windDirection: item.wind.deg,
        windGusts: item.wind.gust || 0,
        uvIndex: 0,
        humidity: item.main.humidity,
        pressure: item.main.pressure ?? 0,
        clouds: item.clouds?.all ?? 0,
        visibility: item.visibility ?? 10000,
      };
    });

    return {
      latitude: lat,
      longitude: lon,
      timezone: 'Unknown',
      hourly: hourlyEntries,
      fetchedFrom: 'OpenWeatherMap',
      fetchedAt: new Date(),
    };
  }

  private async fetchDailyFromOpenMeteo(lat: number, lon: number, days: number, units: 'metric' | 'imperial'): Promise<any> {
    const tempUnit = units === 'imperial' ? 'fahrenheit' : 'celsius';
    const speedUnit = units === 'imperial' ? 'mph' : 'kmh';

    const url = `${config.weather.openMeteoBaseUrl}/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_sum,precipitation_probability_max,weather_code,wind_speed_10m_max,wind_gusts_10m_max,uv_index_max,sunrise,sunset&forecast_days=${days}&temperature_unit=${tempUnit}&wind_speed_unit=${speedUnit}`;

    const response = await fetchWithRetry(url,
      { headers: { 'User-Agent': 'WeatherSphere/1.0' } },
      { timeout: this.PROVIDER_TIMEOUT, retries: 1, retryOnStatus: [429, 500, 502, 503, 504] }
    );
    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.reason || `Open-Meteo API error (${response.status})`);
    }

    if (!data?.daily) {
      throw new Error('Open-Meteo response missing daily data');
    }

    return {
      latitude: lat,
      longitude: lon,
      timezone: data.timezone,
      daily: this.formatDailyData(data.daily),
      fetchedFrom: 'Open-Meteo',
      fetchedAt: new Date(),
    };
  }

  private async fetchDailyFromWeatherAPI(lat: number, lon: number, days: number, units: 'metric' | 'imperial'): Promise<any> {
    const q = `${lat},${lon}`;
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${config.weather.weatherapiKey}&q=${q}&days=${Math.min(days, 14)}&aqi=no`;

    const response = await fetchWithRetry(url, {}, { timeout: this.PROVIDER_TIMEOUT, retries: 1, retryOnStatus: [429, 500, 502, 503, 504] });
    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || `WeatherAPI error (${response.status})`);
    }

    const dailyEntries = (data.forecast?.forecastday || []).map((day: any) => {
      const weatherCode = this.mapWeatherAPIConditionToCode(day.day.condition?.text || '');
      const wc = this.weatherCodeMap[weatherCode] || { main: 'Unknown', desc: 'Unknown', icon: '01d' };
      return {
        date: day.date,
        tempMax: units === 'imperial' ? day.day.maxtemp_f : day.day.maxtemp_c,
        tempMin: units === 'imperial' ? day.day.mintemp_f : day.day.mintemp_c,
        apparentTempMax: units === 'imperial' ? day.day.maxtemp_f : day.day.maxtemp_c,
        apparentTempMin: units === 'imperial' ? day.day.mintemp_f : day.day.mintemp_c,
        precipitationSum: day.day.totalprecip_mm,
        precipitationProb: day.day.daily_chance_of_rain || 0,
        weatherCode,
        weatherMain: wc.main,
        weatherDesc: wc.desc,
        weatherIcon: wc.icon,
        windSpeedMax: units === 'imperial' ? day.day.maxwind_mph : day.day.maxwind_kph,
        windGustsMax: units === 'imperial' ? day.day.maxwind_mph : day.day.maxwind_kph,
        uvIndexMax: day.day.uv || 0,
        sunrise: day.astro?.sunrise || '',
        sunset: day.astro?.sunset || '',
        pressure: 0,
        humidity: day.day.avghumidity ?? 0,
        clouds: 0,
        windDeg: 0,
      };
    });

    return {
      latitude: lat,
      longitude: lon,
      timezone: data.location?.tz_id || 'Unknown',
      daily: dailyEntries,
      fetchedFrom: 'WeatherAPI',
      fetchedAt: new Date(),
    };
  }

  private async fetchDailyFromOpenWeatherMap(lat: number, lon: number, days: number, units: 'metric' | 'imperial'): Promise<any> {
    const cnt = Math.min(days, 16);
    const url = `https://api.openweathermap.org/data/2.5/forecast/daily?lat=${lat}&lon=${lon}&appid=${config.weather.openweathermapApiKey}&units=${units}&cnt=${cnt}`;

    const response = await fetchWithRetry(url, {}, { timeout: this.PROVIDER_TIMEOUT, retries: 1, retryOnStatus: [429, 500, 502, 503, 504] });
    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `OpenWeatherMap API error (${response.status})`);
    }

    const dailyEntries = (data.list || []).map((item: any) => {
      const weatherCode = item.weather[0].id;
      return {
        date: new Date(item.dt * 1000).toISOString().split('T')[0],
        tempMax: item.temp.max,
        tempMin: item.temp.min,
        apparentTempMax: item.temp.max,
        apparentTempMin: item.temp.min,
        precipitationSum: item.rain || 0,
        precipitationProb: item.pop ? item.pop * 100 : 0,
        weatherCode,
        weatherMain: item.weather[0].main || 'Unknown',
        weatherDesc: item.weather[0].description || '',
        weatherIcon: item.weather[0].icon || '01d',
        windSpeedMax: item.speed,
        windGustsMax: item.gust || 0,
        uvIndexMax: 0,
        sunrise: new Date(item.sunrise * 1000).toISOString(),
        sunset: new Date(item.sunset * 1000).toISOString(),
        pressure: 0,
        humidity: 0,
        clouds: 0,
        windDeg: 0,
      };
    });

    return {
      latitude: lat,
      longitude: lon,
      timezone: 'Unknown',
      daily: dailyEntries,
      fetchedFrom: 'OpenWeatherMap',
      fetchedAt: new Date(),
    };
  }

  private async fetchHistoryFromOpenMeteo(lat: number, lon: number, startDate: string, endDate: string, units: 'metric' | 'imperial'): Promise<any> {
    const tempUnit = units === 'imperial' ? 'fahrenheit' : 'celsius';

    const url = `${config.weather.openMeteoBaseUrl}/archive?latitude=${lat}&longitude=${lon}&start_date=${startDate}&end_date=${endDate}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&temperature_unit=${tempUnit}`;

    const response = await fetchWithRetry(url,
      { headers: { 'User-Agent': 'WeatherSphere/1.0' } },
      { timeout: this.PROVIDER_TIMEOUT, retries: 1, retryOnStatus: [429, 500, 502, 503, 504] }
    );
    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.reason || `Open-Meteo API error (${response.status})`);
    }

    if (!data?.daily) {
      throw new Error('Open-Meteo archive response missing daily data');
    }

    return {
      latitude: lat,
      longitude: lon,
      timezone: data.timezone,
      daily: this.formatDailyData(data.daily),
      fetchedFrom: 'Open-Meteo Archive',
    };
  }

  private formatHourlyData(hourly: any): any[] {
    if (!hourly || !hourly.time) return [];

    return hourly.time.map((time: string, index: number) => {
      const code = hourly.weather_code[index];
      const weather = this.weatherCodeMap[code] || { main: 'Unknown', desc: 'Unknown', icon: '01d' };
      return {
        time,
        temperature: hourly.temperature_2m[index],
        feelsLike: hourly.apparent_temperature[index],
        precipitationProb: hourly.precipitation_probability[index],
        precipitation: hourly.precipitation[index],
        weatherCode: code,
        weatherMain: weather.main,
        weatherDesc: weather.desc,
        weatherIcon: weather.icon,
        windSpeed: hourly.wind_speed_10m[index],
        windDirection: hourly.wind_direction_10m[index],
        windGusts: hourly.wind_gusts_10m[index],
        uvIndex: hourly.uv_index[index],
        humidity: hourly.relative_humidity_2m[index],
        pressure: 0,
        clouds: 0,
        visibility: 10000,
      };
    });
  }

  private formatDailyData(daily: any): any[] {
    if (!daily || !daily.time) return [];

    return daily.time.map((time: string, index: number) => {
      const code = daily.weather_code[index];
      const weather = this.weatherCodeMap[code] || { main: 'Unknown', desc: 'Unknown', icon: '01d' };
      return {
        date: time,
        tempMax: daily.temperature_2m_max[index],
        tempMin: daily.temperature_2m_min[index],
        apparentTempMax: daily.apparent_temperature_max?.[index],
        apparentTempMin: daily.apparent_temperature_min?.[index],
        precipitationSum: daily.precipitation_sum[index],
        precipitationProb: daily.precipitation_probability_max?.[index],
        weatherCode: code,
        weatherMain: weather.main,
        weatherDesc: weather.desc,
        weatherIcon: weather.icon,
        windSpeedMax: daily.wind_speed_10m_max[index],
        windGustsMax: daily.wind_gusts_10m_max?.[index],
        uvIndexMax: daily.uv_index_max?.[index],
        sunrise: daily.sunrise?.[index],
        sunset: daily.sunset?.[index],
        pressure: 0,
        humidity: 0,
        clouds: 0,
        windDeg: 0,
      };
    });
  }

  private mapWeatherAPIConditionToCode(text: string): number {
    const map: Record<string, number> = {
      'clear': 0, 'sunny': 0,
      'partly cloudy': 2, 'cloudy': 3, 'overcast': 3,
      'mist': 45, 'fog': 45, 'freezing fog': 48,
      'light drizzle': 51, 'drizzle': 53, 'heavy drizzle': 55,
      'light rain': 61, 'moderate rain': 63, 'heavy rain': 65,
      'light snow': 71, 'snow': 73, 'heavy snow': 75,
      'thunderstorm': 95, 'heavy thunderstorm': 96,
    };
    const lower = text.toLowerCase();
    for (const [key, code] of Object.entries(map)) {
      if (lower.includes(key)) return code;
    }
    return 0;
  }
}

export const weatherService = new WeatherService();
