import { Router } from 'express';
import { validate } from '@middleware/validate';
import { weatherQuerySchema } from '@validators/weather';
import { getCurrentAQI } from '@controllers/aqi.controller';
import { authenticate } from '@middleware/auth';
import { apiRateLimiter } from '@middleware/rateLimiter';

const router = Router();

router.use(authenticate);
router.use(apiRateLimiter);

router.get('/current', validate(weatherQuerySchema, 'query'), getCurrentAQI);

export default router;
