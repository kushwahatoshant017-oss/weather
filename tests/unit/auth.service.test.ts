import { AuthService } from '@services/auth.service';
import { ApiError } from '@utils/apiError';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

jest.mock('@repositories/user.repository', () => ({
  userRepository: {
    findByEmail: jest.fn(),
    findByGoogleId: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateLastLogin: jest.fn(),
    findById: jest.fn(),
  },
}));

jest.mock('@repositories/session.repository', () => ({
  sessionRepository: {
    create: jest.fn(),
    findByRefreshToken: jest.fn(),
    revokeSession: jest.fn(),
    revokeAllUserSessions: jest.fn(),
  },
}));

jest.mock('@services/email.service', () => ({
  emailService: {
    sendVerificationEmail: jest.fn(),
    sendPasswordResetEmail: jest.fn(),
  },
}));

jest.mock('@services/audit.service', () => ({
  auditService: {
    log: jest.fn(),
  },
}));

jest.mock('@services/lockout.service', () => ({
  lockoutService: {
    isLocked: jest.fn().mockResolvedValue(false),
    recordFailedAttempt: jest.fn().mockResolvedValue(undefined),
    resetFailedAttempts: jest.fn().mockResolvedValue(undefined),
  },
}));

jest.mock('@database/client', () => {
  const m = {
    emailVerificationToken: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    passwordResetToken: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };
  return {
    __esModule: true,
    default: m,
    prisma: m,
  };
});

jest.mock('@database/redis', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  },
  redisClient: {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  },
}));

jest.mock('@utils/encryption', () => {
  const actual = jest.requireActual('@utils/encryption');
  return {
    ...actual,
    hashToken: jest.fn(),
    generateRandomToken: jest.fn().mockReturnValue('test-random-token'),
  };
});

jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

const mockUserRepository = require('@repositories/user.repository').userRepository;
const mockSessionRepository = require('@repositories/session.repository').sessionRepository;

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
    jest.clearAllMocks();
  });

  describe('register', () => {
    const registerData = {
      email: 'test@example.com',
      password: 'Password123!',
      firstName: 'Test',
      lastName: 'User',
    };

    it('should register a new user successfully', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
      mockUserRepository.create.mockResolvedValue({
        id: 'user-1',
        email: registerData.email,
        firstName: registerData.firstName,
        lastName: registerData.lastName,
        role: 'USER',
      });
      require('@database/client').default.emailVerificationToken.create.mockResolvedValue({ id: 'token-1' });
      mockSessionRepository.create.mockResolvedValue({ id: 'session-1', refreshToken: 'refresh-token' });
      (jwt.sign as jest.Mock).mockReturnValue('access-token');

      const result = await authService.register(
        registerData.email,
        registerData.password,
        registerData.firstName,
        registerData.lastName
      );

      expect(result).toBeDefined();
      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe('test-random-token');
      expect(result.user.email).toBe(registerData.email);
    });

    it('should throw conflict error if email already exists', async () => {
      mockUserRepository.findByEmail.mockResolvedValue({ id: 'existing-user', email: registerData.email });

      await expect(
        authService.register(registerData.email, registerData.password)
      ).rejects.toThrow(ApiError);
    });
  });

  describe('login', () => {
    const loginData = {
      email: 'test@example.com',
      password: 'Password123!',
    };

    it('should login successfully with valid credentials', async () => {
      mockUserRepository.findByEmail.mockResolvedValue({
        id: 'user-1',
        email: loginData.email,
        passwordHash: 'hashed-password',
        isActive: true,
        deletedAt: null,
        firstName: 'Test',
        lastName: 'User',
        role: 'USER',
        avatarUrl: null,
        unitSystem: 'METRIC',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockUserRepository.updateLastLogin.mockResolvedValue({});
      mockSessionRepository.create.mockResolvedValue({ id: 'session-1', refreshToken: 'refresh-token' });
      (jwt.sign as jest.Mock).mockReturnValue('access-token');

      const result = await authService.login(loginData.email, loginData.password);

      expect(result).toBeDefined();
      expect(result.accessToken).toBe('access-token');
      expect(result.user.email).toBe(loginData.email);
    });

    it('should throw unauthorized for invalid password', async () => {
      mockUserRepository.findByEmail.mockResolvedValue({
        id: 'user-1',
        email: loginData.email,
        passwordHash: 'hashed-password',
        isActive: true,
        deletedAt: null,
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        authService.login(loginData.email, loginData.password)
      ).rejects.toThrow(ApiError);
    });

    it('should throw unauthorized for non-existent email', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login(loginData.email, loginData.password)
      ).rejects.toThrow(ApiError);
    });
  });

  describe('refreshTokens', () => {
    it('should refresh tokens successfully', async () => {
      mockSessionRepository.findByRefreshToken.mockResolvedValue({
        id: 'session-1',
        userId: 'user-1',
        isRevoked: false,
        expiresAt: new Date(Date.now() + 86400000),
        user: { id: 'user-1', email: 'test@example.com', role: 'USER' },
      });
      mockSessionRepository.revokeSession.mockResolvedValue({});
      mockUserRepository.findById.mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
        isActive: true,
        deletedAt: null,
        role: 'USER',
      });
      mockSessionRepository.create.mockResolvedValue({ id: 'session-2', refreshToken: 'new-refresh-token' });
      (jwt.sign as jest.Mock).mockReturnValue('new-access-token');

      const result = await authService.refreshTokens('valid-refresh-token');

      expect(result).toBeDefined();
      expect(result.accessToken).toBe('new-access-token');
    });

    it('should throw unauthorized for expired token', async () => {
      mockSessionRepository.findByRefreshToken.mockResolvedValue({
        id: 'session-1',
        isRevoked: false,
        expiresAt: new Date(Date.now() - 86400000),
      });

      await expect(
        authService.refreshTokens('expired-refresh-token')
      ).rejects.toThrow(ApiError);
    });
  });

  describe('verifyEmail', () => {
    it('should verify email successfully', async () => {
      const encryption = require('@utils/encryption');
      encryption.hashToken.mockReturnValue('mocked-hash');
      require('@database/client').default.emailVerificationToken.findUnique.mockResolvedValue({
        id: 'token-1',
        userId: 'user-1',
        token: 'mocked-hash',
        isUsed: false,
        expiresAt: new Date(Date.now() + 86400000),
      });
      require('@database/client').default.emailVerificationToken.update.mockResolvedValue({});
      mockUserRepository.update.mockResolvedValue({});

      await expect(authService.verifyEmail('valid-token')).resolves.not.toThrow();
    });
  });

  describe('forgotPassword', () => {
    it('should create reset token and send email', async () => {
      mockUserRepository.findByEmail.mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
      });
      require('@database/client').default.passwordResetToken.create.mockResolvedValue({ id: 'reset-1' });

      await expect(authService.forgotPassword('test@example.com')).resolves.not.toThrow();
    });

    it('should silently return if email not found', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      await expect(authService.forgotPassword('nonexistent@example.com')).resolves.not.toThrow();
    });
  });
});
