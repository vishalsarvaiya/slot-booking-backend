import { Router } from 'express';
import { createBooking, getBookingLink } from '../controllers/publicBooking.controller.js';
import { bookingCreateLimiter, publicLookupLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import { createBookingSchema } from '../validators/booking.validators.js';

const router = Router();

router.get('/booking-links/:token', publicLookupLimiter, getBookingLink);
router.post(
  '/booking-links/:token/bookings',
  bookingCreateLimiter,
  validateBody(createBookingSchema),
  createBooking,
);

export default router;
