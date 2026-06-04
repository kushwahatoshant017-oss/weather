import { WeatherService } from '@services/weather.service';

jest.mock('@config/index', () => ({
  __esModule: true,
  default: {
    weather: {
      openweathermapApiKey: 'test-owm-key',
      weatherapiKey: 'test-weatherapi-key',
      openMeteoBaseUrl: 'https://api.open-meteo.com/v1',
    },
    logging: {
      level: 'debug',
      filePath: 'logs/test.log',
    },
  },
}));

jest.mock('@repositories/weather.repository', () => ({
  weatherRepository: {
    create: jest.fn(),
    findHistory: jest.fn(),
  },
}));

jest.mock('@repositories/forecast.repository', () => ({
  forecastRepository: {
    createMany: jest.fn(),
  },
}));

jest.mock('@database/redis', () => {
  const r = {
    __esModule: true,
    default: { get: jest.fn(), set: jest.fn(), del: jest.fn() },
    redisClient: { get: jest.fn(), set: jest.fn(), del: jest.fn() },
  };
  return r;
});

global.fetch = jest.fn();

describe('WeatherService', () => {
  let weatherService: WeatherService;

  beforeEach(() => {
    weatherService = new WeatherService();
    jest.clearAllMocks();
  });

  describe('getCurrentWeather', () => {
    const mockApiResponse = {
      current: {
        temperature_2m: 22.5,
        relative_humidity_2m: 65,
        apparent_temperature: 21.0,
        precipitation: 0,
        weather_code: 0,
        wind_speed_10m: 12.3,
        wind_direction_10m: 180,
        wind_gusts_10m: 15.0,
        uv_index: 5,
      },
      timezone: 'America/New_York',
    };

    beforeEach(() => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(mockApiResponse),
      });
    });

    it('should return cached data if available', async () => {
      const cachedData = { temperature: 22.5, locationName: 'Cached' };
      require('@database/redis').default.get.mockResolvedValue(cachedData);

      const result = await weatherService.getCurrentWeather(40.7128, -74.006, 'metric');

      expect(result).toEqual(cachedData);
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('should fetch from Open-Meteo on cache miss', async () => {
      require('@database/redis').default.get.mockResolvedValue(null);
      require('@database/redis').default.set.mockResolvedValue(true);
      const wr = require('@repositories/weather.repository').weatherRepository;
      wr.create.mockResolvedValue({});

      const result = await weatherService.getCurrentWeather(40.7128, -74.006, 'metric');

      expect(result).toBeDefined();
      expect(result.temperature).toBe(22.5);
      expect(result.latitude).toBe(40.7128);
      expect(result.longitude).toBe(-74.006);
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it('should fallback on API failure', async () => {
      require('@database/redis').default.get.mockResolvedValue(null);
      (global.fetch as jest.Mock).mockImplementation((url: string) => {
        if (url.includes('open-meteo.com') || url.includes('weatherapi.com')) {
          return Promise.reject(new Error('Network error'));
        }
        return Promise.resolve({
          ok: true,
          json: jest.fn().mockResolvedValue({
            name: 'New York',
            main: { temp: 20, feels_like: 18, temp_min: 15, temp_max: 25, pressure: 1013, humidity: 60 },
            wind: { speed: 5, deg: 180, gust: 8 },
            clouds: { all: 20 },
            visibility: 10000,
            weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
            sys: { sunrise: 1600000000, sunset: 1600040000 },
            rain: {},
            snow: {},
          }),
        });
      });

      const result = await weatherService.getCurrentWeather(40.7128, -74.006, 'metric');

      expect(result).toBeDefined();
      expect(result.fetchedFrom).toBe('OpenWeatherMap');
    });

    it('should throw error when all providers fail', async () => {
      require('@database/redis').default.get.mockResolvedValue(null);
      (global.fetch as jest.Mock).mockRejectedValue(new Error('All providers failed'));

      process.env.OPENWEATHERMAP_API_KEY = '';
      process.env.WEATHERAPI_KEY = '';

      await expect(
        weatherService.getCurrentWeather(40.7128, -74.006, 'metric')
      ).rejects.toThrow();
    });
  });

  describe('getHourlyForecast', () => {
    it('should return hourly forecast data', async () => {
      require('@database/redis').default.get.mockResolvedValue(null);
      require('@database/redis').default.set.mockResolvedValue(true);

      const mockHourlyData = {
        hourly: {
          time: ['2024-01-01T00:00', '2024-01-01T01:00'],
          temperature_2m: [20, 19],
          apparent_temperature: [18, 17],
          precipitation_probability: [10, 20],
          precipitation: [0, 0.5],
          weather_code: [0, 1],
          wind_speed_10m: [10, 12],
          wind_direction_10m: [180, 190],
          wind_gusts_10m: [15, 16],
          uv_index: [0, 0],
          relative_humidity_2m: [70, 75],
        },
        timezone: 'America/New_York',
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(mockHourlyData),
      });

      const result = await weatherService.getHourlyForecast(40.7128, -74.006, 48, 'metric');

      expect(result).toBeDefined();
      expect(result.hourly).toHaveLength(2);
    });
  });

  describe('getDailyForecast', () => {
    it('should return daily forecast data', async () => {
      require('@database/redis').default.get.mockResolvedValue(null);
      require('@database/redis').default.set.mockResolvedValue(true);

      const mockDailyData = {
        daily: {
          time: ['2024-01-01', '2024-01-02'],
          temperature_2m_max: [25, 24],
          temperature_2m_min: [15, 14],
          apparent_temperature_max: [24, 23],
          apparent_temperature_min: [14, 13],
          precipitation_sum: [0, 2],
          precipitation_probability_max: [10, 60],
          weather_code: [0, 61],
          wind_speed_10m_max: [15, 20],
          wind_gusts_10m_max: [20, 25],
          uv_index_max: [6, 5],
          sunrise: ['06:00', '06:01'],
          sunset: ['18:00', '17:59'],
        },
        timezone: 'America/New_York',
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(mockDailyData),
      });

      const result = await weatherService.getDailyForecast(40.7128, -74.006, 7, 'metric');

      expect(result).toBeDefined();
      expect(result.daily).toHaveLength(2);
    });
  });

  describe('getWeatherHistory', () => {
    it('should throw error for date range > 30 days', async () => {
      await expect(
        weatherService.getWeatherHistory(40.7128, -74.006, '2024-01-01', '2024-02-15', 'metric')
      ).rejects.toThrow('Date range must not exceed 30 days');
    });

    it('should return cached DB results if available', async () => {
      const dbResults = [{ temperature: 22, fetchedAt: new Date() }];
      const wr = require('@repositories/weather.repository').weatherRepository;
      wr.findHistory.mockResolvedValue(dbResults);

      const result = await weatherService.getWeatherHistory(40.7128, -74.006, '2024-01-01', '2024-01-05', 'metric');

      expect(result).toEqual(dbResults);
    });

    it('should fetch from API if DB has no records', async () => {
      const wr = require('@repositories/weather.repository').weatherRepository;
      wr.findHistory.mockResolvedValue([]);

      const mockHistoryData = {
        daily: {
          time: ['2024-01-01', '2024-01-02'],
          temperature_2m_max: [25, 24],
          temperature_2m_min: [15, 14],
          precipitation_sum: [0, 2],
          weather_code: [0, 61],
          wind_speed_10m_max: [15, 20],
        },
        timezone: 'America/New_York',
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(mockHistoryData),
      });

      const result = await weatherService.getWeatherHistory(40.7128, -74.006, '2024-01-01', '2024-01-05', 'metric');

      expect(result).toBeDefined();
      expect(result.daily).toHaveLength(2);
    });
  });
});
