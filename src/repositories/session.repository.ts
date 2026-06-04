import { Prisma } from '@prisma/client';
import prisma from '@database/client';
import { hashToken } from '@utils/encryption';

type SessionCreateInput = Prisma.SessionCreateInput;

const sessionSelect = {
  id: true, userId: true, refreshToken: true, isRevoked: true,
  expiresAt: true, userAgent: true, ipAddress: true, createdAt: true,
};

export class SessionRepository {
  async create(data: SessionCreateInput) {
    const hashedToken = hashToken(data.refreshToken);
    return prisma.session.create({
      data: { ...data, refreshToken: hashedToken },
      select: { id: true, refreshToken: true, expiresAt: true },
    });
  }

  async findByRefreshToken(refreshToken: string) {
    return prisma.session.findUnique({
      where: { refreshToken: hashToken(refreshToken) },
      select: sessionSelect,
    });
  }

  async revokeSession(id: string) {
    return prisma.session.update({
      where: { id },
      data: { isRevoked: true },
      select: { id: true, isRevoked: true },
    });
  }

  async revokeAllUserSessions(userId: string) {
    return prisma.session.updateMany({
      where: { userId, isRevoked: false },
      data: { isRevoked: true },
    });
  }

  async cleanExpired() {
    const result = await prisma.session.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
    return result.count;
  }
}

export const sessionRepository = new SessionRepository();
