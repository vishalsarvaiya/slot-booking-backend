import { Router } from 'express';
import { create } from '../controllers/bookingLink.controller.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

router.post('/', authenticate, create);

export default router;
