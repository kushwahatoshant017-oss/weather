import { Prisma } from '@prisma/client';
import prisma from '@database/client';

type AlertCreateInput = Prisma.AlertCreateInput;

const alertSelect = {
  id: true, userId: true, locationLat: true, locationLon: true,
  locationName: true, alertType: true, condition: true,
  thresholdValue: true, unitSystem: true, isActive: true,
  lastTriggeredAt: true, cooldownMinutes: true, createdAt: true,
};

export class AlertRepository {
  async create(data: AlertCreateInput) {
    return prisma.alert.create({ data, select: alertSelect });
  }

  async findByUser(userId: string, isActive?: boolean) {
    const where: any = { userId };
    if (isActive !== undefined) {
      where.isActive = isActive;
    }
    return prisma.alert.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: alertSelect,
    });
  }

  async findByIdAndUser(id: string, userId: string) {
    return prisma.alert.findFirst({
      where: { id, userId },
      select: alertSelect,
    });
  }

  async update(id: string, data: Partial<Prisma.AlertUpdateInput>) {
    return prisma.alert.update({
      where: { id },
      data,
      select: alertSelect,
    });
  }

  async softDelete(id: string) {
    return prisma.alert.update({
      where: { id },
      data: { isActive: false },
      select: { id: true, isActive: true },
    });
  }

  async findAlertsNeedingCheck() {
    return prisma.alert.findMany({
      where: { isActive: true },
      select: {
        ...alertSelect,
        user: { select: { email: true } },
      },
    });
  }
}

export const alertRepository = new AlertRepository();
