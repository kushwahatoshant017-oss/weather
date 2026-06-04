import { AQIService } from '@services/aqi.service';

jest.mock('@repositories/aqi.repository', () => ({
  aqiRepository: {
    create: jest.fn(),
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

describe('AQIService', () => {
  let aqiService: AQIService;

  beforeEach(() => {
    aqiService = new AQIService();
    jest.clearAllMocks();
  });

  describe('getCurrentAQI', () => {
    const mockOpenMeteoResponse = {
      current: {
        european_aqi: 25,
        pm2_5: 12,
        pm10: 20,
        ozone: 60,
        nitrogen_dioxide: 15,
        sulphur_dioxide: 5,
        carbon_monoxide: 300,
      },
    };

    it('should return cached data if available', async () => {
      const cachedData = { aqi: 2, pm25: 12 };
      require('@database/redis').default.get.mockResolvedValue(cachedData);

      const result = await aqiService.getCurrentAQI(40.7128, -74.006);

      expect(result).toEqual(cachedData);
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('should fetch from Open-Meteo on cache miss', async () => {
      require('@database/redis').default.get.mockResolvedValue(null);
      require('@database/redis').default.set.mockResolvedValue(true);
      require('@repositories/aqi.repository').aqiRepository.create.mockResolvedValue({});

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue(mockOpenMeteoResponse),
      });

      const result = await aqiService.getCurrentAQI(40.7128, -74.006);

      expect(result).toBeDefined();
      expect(result.aqi).toBe(2);
      expect(result.pm25).toBe(12);
      expect(result.fetchedFrom).toBe('Open-Meteo');
    });

    it('should handle API failure gracefully', async () => {
      require('@database/redis').default.get.mockResolvedValue(null);
      (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

      await expect(
        aqiService.getCurrentAQI(40.7128, -74.006)
      ).rejects.toThrow('Failed to fetch current AQI. All providers unavailable.');
    });
  });

  describe('getAQIDescription', () => {
    it('should return correct description for AQI values', () => {
      expect(aqiService.getAQIDescription(1)).toBe('Good');
      expect(aqiService.getAQIDescription(3)).toBe('Moderate');
      expect(aqiService.getAQIDescription(5)).toBe('Very Poor');
      expect(aqiService.getAQIDescription(99)).toBe('Unknown');
    });
  });

  describe('getAQIColor', () => {
    it('should return correct color for AQI values', () => {
      expect(aqiService.getAQIColor(1)).toBe('#00e400');
      expect(aqiService.getAQIColor(5)).toBe('#7e0023');
    });
  });
});
