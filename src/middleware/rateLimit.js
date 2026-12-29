import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const TEN_MINUTES = 10 * 60 * 1000;

function createLimiter({ windowMs, limit, code, message, skipSuccessfulRequests = false }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skipSuccessfulRequests,
    skip: () => env.isTest,
    handler(req, res) {
      res.status(429).json({
        success: false,
        error: { code, message },
      });
    },
  });
}

export const apiLimiter = createLimiter({
  windowMs: FIFTEEN_MINUTES,
  limit: 300,
  code: 'RATE_LIMITED',
  message: 'Too many requests. Please slow down and try again shortly.',
});

export const loginLimiter = createLimiter({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  code: 'TOO_MANY_ATTEMPTS',
  message: 'Too many sign-in attempts. Please wait a few minutes and try again.',
  skipSuccessfulRequests: true,
});

export const registerLimiter = createLimiter({
  windowMs: FIFTEEN_MINUTES,
  limit: 20,
  code: 'TOO_MANY_ATTEMPTS',
  message: 'Too many registration attempts. Please wait a few minutes and try again.',
});

export const publicLookupLimiter = createLimiter({
  windowMs: FIFTEEN_MINUTES,
  limit: 180,
  code: 'RATE_LIMITED',
  message: 'Too many requests. Please slow down and try again shortly.',
});

export const bookingCreateLimiter = createLimiter({
  windowMs: TEN_MINUTES,
  limit: 20,
  code: 'TOO_MANY_BOOKINGS',
  message: 'Too many booking attempts. Please wait a few minutes and try again.',
});
