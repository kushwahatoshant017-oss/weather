import { Request, Response } from 'express';
import { aqiService } from '@services/aqi.service';
import { sendSuccess } from '@utils/response';
import { asyncHandler } from '@middleware/errorHandler';

function mapAQIResponse(data: any) {
  return {
    aqi: data.aqi,
    pm25: data.pm25 ?? 0,
    pm10: data.pm10 ?? 0,
    o3: data.o3 ?? 0,
    no2: data.no2 ?? 0,
    so2: data.so2 ?? 0,
    co: data.co ?? 0,
  };
}

export const getCurrentAQI = asyncHandler(async (req: Request, res: Response) => {
  const { lat, lon } = req.query;
  const result = await aqiService.getCurrentAQI(Number(lat), Number(lon));
  sendSuccess(res, mapAQIResponse({
    ...result,
    description: aqiService.getAQIDescription(result.aqi),
    color: aqiService.getAQIColor(result.aqi),
  }), 'AQI data retrieved');
});
