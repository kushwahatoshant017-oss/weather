import { AlertService } from '@services/alert.service';
import { ApiError } from '@utils/apiError';

jest.mock('@repositories/alert.repository', () => ({
  alertRepository: {
    create: jest.fn(),
    findByUser: jest.fn(),
    findByIdAndUser: jest.fn(),
    softDelete: jest.fn(),
    findAlertsNeedingCheck: jest.fn(),
    update: jest.fn(),
  },
}));

jest.mock('@services/weather.service', () => ({
  weatherService: {
    getCurrentWeather: jest.fn(),
  },
}));

jest.mock('@services/email.service', () => ({
  emailService: {
    sendAlertNotification: jest.fn(),
  },
}));

jest.mock('@services/notification.service', () => ({
  notificationService: {
    send: jest.fn(),
  },
}));

const mockAlertRepo = require('@repositories/alert.repository').alertRepository;
const mockWeatherService = require('@services/weather.service').weatherService;

describe('AlertService', () => {
  let alertService: AlertService;

  beforeEach(() => {
    alertService = new AlertService();
    jest.clearAllMocks();
  });

  describe('create', () => {
    const alertData = {
      locationLat: 40.7128,
      locationLon: -74.006,
      locationName: 'New York',
      alertType: 'TEMPERATURE',
      condition: 'ABOVE',
      thresholdValue: 35,
    };

    it('should create an alert successfully', async () => {
      mockAlertRepo.create.mockResolvedValue({ id: 'alert-1', ...alertData, userId: 'user-1' });

      const result = await alertService.create('user-1', alertData);

      expect(result).toBeDefined();
      expect(result.id).toBe('alert-1');
      expect(mockAlertRepo.create).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all alerts for user', async () => {
      const alerts = [{ id: 'alert-1' }, { id: 'alert-2' }];
      mockAlertRepo.findByUser.mockResolvedValue(alerts);

      const result = await alertService.findAll('user-1');

      expect(result).toHaveLength(2);
    });
  });

  describe('delete', () => {
    it('should delete alert if found', async () => {
      mockAlertRepo.findByIdAndUser.mockResolvedValue({ id: 'alert-1', userId: 'user-1' });
      mockAlertRepo.softDelete.mockResolvedValue({});

      await expect(alertService.delete('alert-1', 'user-1')).resolves.not.toThrow();
    });

    it('should throw not found if alert does not exist', async () => {
      mockAlertRepo.findByIdAndUser.mockResolvedValue(null);

      await expect(alertService.delete('alert-1', 'user-1')).rejects.toThrow(ApiError);
    });
  });

  describe('checkAlerts', () => {
    it('should trigger alerts when conditions are met', async () => {
      const alerts = [
        {
          id: 'alert-1',
          userId: 'user-1',
          locationLat: 40.7128,
          locationLon: -74.006,
          locationName: 'New York',
          alertType: 'TEMPERATURE',
          condition: 'ABOVE',
          thresholdValue: 30,
          lastTriggeredAt: null,
          cooldownMinutes: 60,
          user: { email: 'test@example.com' },
        },
      ];

      mockAlertRepo.findAlertsNeedingCheck.mockResolvedValue(alerts);
      mockWeatherService.getCurrentWeather.mockResolvedValue({ temperature: 35 });
      mockAlertRepo.update.mockResolvedValue({});

      await alertService.checkAlerts();

      expect(mockAlertRepo.update).toHaveBeenCalled();
    });

    it('should not trigger if condition is not met', async () => {
      const alerts = [
        {
          id: 'alert-1',
          userId: 'user-1',
          locationLat: 40.7128,
          locationLon: -74.006,
          locationName: 'New York',
          alertType: 'TEMPERATURE',
          condition: 'ABOVE',
          thresholdValue: 30,
          lastTriggeredAt: null,
          cooldownMinutes: 60,
        },
      ];

      mockAlertRepo.findAlertsNeedingCheck.mockResolvedValue(alerts);
      mockWeatherService.getCurrentWeather.mockResolvedValue({ temperature: 25 });

      await alertService.checkAlerts();

      expect(mockAlertRepo.update).not.toHaveBeenCalled();
    });
  });
});
