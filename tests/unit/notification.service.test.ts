import { notificationService } from '@services/notification.service';

jest.mock('@repositories/notification.repository', () => ({
  notificationRepository: {
    create: jest.fn(),
    findByUser: jest.fn(),
    markAsRead: jest.fn(),
    markAllAsRead: jest.fn(),
    countUnread: jest.fn(),
  },
}));

const mockNotificationRepo = require('@repositories/notification.repository').notificationRepository;

describe('NotificationService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('send', () => {
    it('should create a notification', async () => {
      mockNotificationRepo.create.mockResolvedValue({ id: 'notif-1', title: 'Test' });

      const result = await notificationService.send({
        userId: 'user-1',
        title: 'Test Notification',
        message: 'Test message',
      });

      expect(result).toBeDefined();
      expect(result.id).toBe('notif-1');
    });
  });

  describe('findAll', () => {
    it('should return paginated notifications', async () => {
      mockNotificationRepo.findByUser.mockResolvedValue({
        data: [{ id: 'notif-1' }],
        total: 1,
        page: 1,
        limit: 20,
      });

      const result = await notificationService.findAll('user-1', 1, 20);

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('markAsRead', () => {
    it('should mark notification as read', async () => {
      mockNotificationRepo.markAsRead.mockResolvedValue({ count: 1 });

      await expect(
        notificationService.markAsRead('notif-1', 'user-1')
      ).resolves.not.toThrow();
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all notifications as read', async () => {
      mockNotificationRepo.markAllAsRead.mockResolvedValue({ count: 5 });

      await expect(
        notificationService.markAllAsRead('user-1')
      ).resolves.not.toThrow();
    });
  });

  describe('getUnreadCount', () => {
    it('should return unread count', async () => {
      mockNotificationRepo.countUnread.mockResolvedValue(3);

      const count = await notificationService.getUnreadCount('user-1');

      expect(count).toBe(3);
    });
  });
});
