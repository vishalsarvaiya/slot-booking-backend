import { Router } from 'express';
import { create } from '../controllers/availability.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/validate.js';
import { createAvailabilitySchema } from '../validators/booking.validators.js';

const router = Router();

router.post('/', authenticate, validateBody(createAvailabilitySchema), create);

export default router;
