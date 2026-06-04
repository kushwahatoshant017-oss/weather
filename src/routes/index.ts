import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import weatherRoutes from './weather.routes';
import aqiRoutes from './aqi.routes';
import favoriteRoutes from './favorite.routes';
import alertRoutes from './alert.routes';
import adminRoutes from './admin.routes';
import notificationRoutes from './notification.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/weather', weatherRoutes);
router.use('/aqi', aqiRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/alerts', alertRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);

const v1Router = Router();
v1Router.use('/v1', router);

export { router, v1Router };
export default router;
