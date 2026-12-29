import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const tokenOptions = {
  algorithm: 'HS256',
  issuer: env.jwtIssuer,
  audience: env.jwtAudience,
};

const invalidSession = () =>
  new AppError(401, 'SESSION_INVALID', 'Your session has expired. Please sign in again.');

export function createSessionToken(userId) {
  return jwt.sign({}, env.jwtSecret, {
    ...tokenOptions,
    subject: String(userId),
    expiresIn: env.sessionTtlSeconds,
  });
}

export function verifySessionToken(token) {
  try {
    return jwt.verify(token, env.jwtSecret, {
      algorithms: [tokenOptions.algorithm],
      issuer: tokenOptions.issuer,
      audience: tokenOptions.audience,
    });
  } catch {
    throw invalidSession();
  }
}
