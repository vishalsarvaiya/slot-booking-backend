import { env } from '../config/env.js';

const baseCookieOptions = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: 'lax',
  path: '/',
};

export function setSessionCookie(res, token) {
  res.cookie(env.sessionCookieName, token, {
    ...baseCookieOptions,
    maxAge: env.sessionTtlSeconds * 1000,
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(env.sessionCookieName, baseCookieOptions);
}
