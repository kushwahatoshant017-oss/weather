import { Prisma } from '@prisma/client';
import prisma from '@database/client';

type AQIDataCreateInput = Prisma.AQIDataCreateInput;

const aqiSelect = {
  id: true, latitude: true, longitude: true, locationName: true,
  aqi: true, pm25: true, pm10: true, o3: true, no2: true,
  so2: true, co: true, nh3: true, predominantPollen: true,
  fetchedFrom: true, fetchedAt: true,
};

export class AQIRepository {
  async create(data: AQIDataCreateInput) {
    return prisma.aQIData.create({ data, select: aqiSelect });
  }

  async findLatest(lat: number, lon: number) {
    return prisma.aQIData.findFirst({
      where: {
        latitude: { gte: lat - 0.01, lte: lat + 0.01 },
        longitude: { gte: lon - 0.01, lte: lon + 0.01 },
      },
      orderBy: { fetchedAt: 'desc' },
      select: aqiSelect,
    });
  }
}

export const aqiRepository = new AQIRepository();
