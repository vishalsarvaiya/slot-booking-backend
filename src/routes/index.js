import { Router } from 'express';
import authRoutes from './auth.routes.js';
import availabilityRoutes from './availability.routes.js';
import bookingLinkRoutes from './bookingLink.routes.js';
import publicRoutes from './public.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/availability', availabilityRoutes);
router.use('/booking-links', bookingLinkRoutes);
router.use('/public', publicRoutes);

export default router;
