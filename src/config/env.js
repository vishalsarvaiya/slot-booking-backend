import 'dotenv/config';
import { z } from 'zod';

const isTimeZone = (value) => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return true;
  } catch {
    return false;
  }
};

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().trim().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(720).default(168),
  APP_TIMEZONE: z.string().trim().default('UTC').refine(isTimeZone, 'APP_TIMEZONE must be a valid IANA time zone'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid environment configuration: ${details}`);
}

const raw = parsed.data;

export const env = Object.freeze({
  nodeEnv: raw.NODE_ENV,
  isProduction: raw.NODE_ENV === 'production',
  isTest: raw.NODE_ENV === 'test',
  port: raw.PORT,
  mongodbUri: raw.MONGODB_URI,
  jwtSecret: raw.JWT_SECRET,
  sessionTtlSeconds: raw.SESSION_TTL_HOURS * 3600,
  appTimezone: raw.APP_TIMEZONE,
  sessionCookieName: 'slotwise_session',
  jwtIssuer: 'slotwise-api',
  jwtAudience: 'slotwise-web',
});
