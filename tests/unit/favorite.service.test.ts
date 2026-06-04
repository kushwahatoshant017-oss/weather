import { FavoriteService } from '@services/favorite.service';
import { ApiError } from '@utils/apiError';

jest.mock('@repositories/favorite.repository', () => ({
  favoriteRepository: {
    create: jest.fn(),
    findByUser: jest.fn(),
    findByIdAndUser: jest.fn(),
    softDelete: jest.fn(),
    findByCoordinates: jest.fn(),
  },
}));

const mockFavoriteRepo = require('@repositories/favorite.repository').favoriteRepository;

describe('FavoriteService', () => {
  let favoriteService: FavoriteService;

  beforeEach(() => {
    favoriteService = new FavoriteService();
    jest.clearAllMocks();
  });

  describe('create', () => {
    const favoriteData = {
      latitude: 40.7128,
      longitude: -74.006,
      locationName: 'New York, NY',
      label: 'Home',
    };

    it('should create a favorite location', async () => {
      mockFavoriteRepo.findByCoordinates.mockResolvedValue(null);
      mockFavoriteRepo.create.mockResolvedValue({ id: 'fav-1', ...favoriteData, userId: 'user-1' });

      const result = await favoriteService.create('user-1', favoriteData);

      expect(result).toBeDefined();
      expect(result.id).toBe('fav-1');
    });

    it('should throw conflict if location already exists', async () => {
      mockFavoriteRepo.findByCoordinates.mockResolvedValue({ id: 'existing-fav' });

      await expect(
        favoriteService.create('user-1', favoriteData)
      ).rejects.toThrow(ApiError);
    });
  });

  describe('findAll', () => {
    it('should return all favorites for user', async () => {
      const favorites = [{ id: 'fav-1', locationName: 'NYC' }];
      mockFavoriteRepo.findByUser.mockResolvedValue(favorites);

      const result = await favoriteService.findAll('user-1');

      expect(result).toHaveLength(1);
    });
  });

  describe('delete', () => {
    it('should delete favorite if found', async () => {
      mockFavoriteRepo.findByIdAndUser.mockResolvedValue({ id: 'fav-1', userId: 'user-1' });
      mockFavoriteRepo.softDelete.mockResolvedValue({});

      await expect(favoriteService.delete('fav-1', 'user-1')).resolves.not.toThrow();
    });

    it('should throw not found if favorite does not exist', async () => {
      mockFavoriteRepo.findByIdAndUser.mockResolvedValue(null);

      await expect(favoriteService.delete('fav-1', 'user-1')).rejects.toThrow(ApiError);
    });
  });
});
