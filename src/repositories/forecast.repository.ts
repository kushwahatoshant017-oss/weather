import { Prisma, ForecastType } from '@prisma/client';
import prisma from '@database/client';

type ForecastCreateInput = Prisma.ForecastCreateInput;

const forecastSelect = {
  id: true, latitude: true, longitude: true, locationName: true,
  forecastType: true, forecastTime: true,
  temperature: true, feelsLike: true, tempMin: true, tempMax: true,
  pressure: true, humidity: true, windSpeed: true, windDeg: true,
  windGust: true, clouds: true, visibility: true,
  weatherMain: true, weatherDesc: true, weatherIcon: true,
  precipitation: true, precipitationProb: true,
  uvIndex: true, sunrise: true, sunset: true,
  fetchedFrom: true, fetchedAt: true,
};

export class ForecastRepository {
  async createMany(data: ForecastCreateInput[]) {
    return prisma.forecast.createMany({ data });
  }

  async findForecasts(lat: number, lon: number, forecastType: string, from: Date, to: Date) {
    return prisma.forecast.findMany({
      where: {
        latitude: { gte: lat - 0.01, lte: lat + 0.01 },
        longitude: { gte: lon - 0.01, lte: lon + 0.01 },
        forecastType: forecastType as ForecastType,
        forecastTime: { gte: from, lte: to },
      },
      orderBy: { forecastTime: 'asc' },
      select: forecastSelect,
    });
  }

  async findLatestForecast(lat: number, lon: number, forecastType: string) {
    return prisma.forecast.findFirst({
      where: {
        latitude: { gte: lat - 0.01, lte: lat + 0.01 },
        longitude: { gte: lon - 0.01, lte: lon + 0.01 },
        forecastType: forecastType as ForecastType,
      },
      orderBy: { fetchedAt: 'desc' },
      select: forecastSelect,
    });
  }

  async deleteOldForecasts(before: Date) {
    const result = await prisma.forecast.deleteMany({
      where: { fetchedAt: { lt: before } },
    });
    return result.count;
  }
}

export const forecastRepository = new ForecastRepository();
