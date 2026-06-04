import config from '@config/index';
import { aqiRepository } from '@repositories/aqi.repository';
import redisClient from '@database/redis';
import { ApiError } from '@utils/apiError';
import { fetchWithRetry } from '@utils/httpClient';
import logger from '@utils/logger';

interface CircuitState {
  failures: number;
  lastFailure: number;
  halfOpenTry: boolean;
}

export class AQIService {
  private readonly CACHE_TTL = 600;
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
        logger.warn(`${name} AQI failed for ${context}`, { error: msg });
      }
    }

    logger.error(`All AQI providers failed for ${context}`, { errors: errors.join('; ') });
    throw ApiError.internal(`Failed to fetch ${context}. All providers unavailable.`);
  }

  async getCurrentAQI(lat: number, lon: number) {
    const cacheKey = `aqi:current:${lat}:${lon}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) return cached;

    const providerFns = new Map<string, () => Promise<any>>();
    providerFns.set('openmeteo', () => this.fetchFromOpenMeteo(lat, lon));
    if (config.weather.openweathermapApiKey) {
      providerFns.set('openweathermap', () => this.fetchFromOpenWeatherMap(lat, lon));
    }

    const result = await this.fetchWithFallback(providerFns, 'current AQI');
    await redisClient.set(cacheKey, result, this.CACHE_TTL);

    try {
      await aqiRepository.create(result);
    } catch (error) {
      logger.error('Failed to persist AQI data', { error, lat, lon });
    }

    return result;
  }

  private async fetchFromOpenWeatherMap(lat: number, lon: number): Promise<any> {
    const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${config.weather.openweathermapApiKey}`;

    const response = await fetchWithRetry(url, {}, { timeout: this.PROVIDER_TIMEOUT, retries: 1, retryOnStatus: [429, 500, 502, 503, 504] });
    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'OpenWeatherMap AQI API error');
    }

    const list = data.list[0];
    const components = list.components;

    return {
      latitude: lat,
      longitude: lon,
      aqi: list.main.aqi,
      pm25: components.pm2_5,
      pm10: components.pm10,
      o3: components.o3,
      no2: components.no2,
      so2: components.so2,
      co: components.co,
      nh3: components.nh3,
      fetchedFrom: 'OpenWeatherMap',
      fetchedAt: new Date(),
    };
  }

  private async fetchFromOpenMeteo(lat: number, lon: number): Promise<any> {
    const url = `${config.weather.openMeteoBaseUrl}/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,us_aqi,pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,ozone,carbon_monoxide`;

    const response = await fetchWithRetry(url,
      { headers: { 'User-Agent': 'WeatherSphere/1.0' } },
      { timeout: this.PROVIDER_TIMEOUT, retries: 1, retryOnStatus: [429, 500, 502, 503, 504] }
    );
    const data: any = await response.json();

    if (!response.ok) {
      throw new Error(data.reason || 'Open-Meteo AQI API error');
    }

    const current = data.current;

    const aqiValue = current.european_aqi || current.us_aqi || 0;
    const aqiCategory = this.categorizeAQI(aqiValue);

    return {
      latitude: lat,
      longitude: lon,
      aqi: aqiCategory,
      pm25: current.pm2_5,
      pm10: current.pm10,
      o3: current.ozone,
      no2: current.nitrogen_dioxide,
      so2: current.sulphur_dioxide,
      co: current.carbon_monoxide,
      fetchedFrom: 'Open-Meteo',
      fetchedAt: new Date(),
    };
  }

  private categorizeAQI(value: number): number {
    if (value <= 20) return 1;
    if (value <= 40) return 2;
    if (value <= 60) return 3;
    if (value <= 80) return 4;
    return 5;
  }

  getAQIDescription(aqi: number): string {
    const descriptions: Record<number, string> = {
      1: 'Good',
      2: 'Fair',
      3: 'Moderate',
      4: 'Poor',
      5: 'Very Poor',
    };
    return descriptions[aqi] || 'Unknown';
  }

  getAQIColor(aqi: number): string {
    const colors: Record<number, string> = {
      1: '#00e400',
      2: '#ffff00',
      3: '#ff7e00',
      4: '#ff0000',
      5: '#7e0023',
    };
    return colors[aqi] || '#808080';
  }
}

export const aqiService = new AQIService();
