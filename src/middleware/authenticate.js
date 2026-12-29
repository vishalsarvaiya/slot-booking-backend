import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { verifySessionToken } from '../services/session.service.js';
import { AppError } from '../utils/AppError.js';

export async function authenticate(req, res, next) {
  const token = req.cookies?.[env.sessionCookieName];

  if (!token) {
    throw new AppError(401, 'AUTH_REQUIRED', 'Please sign in to continue.');
  }

  const decoded = verifySessionToken(token);

  if (typeof decoded !== 'object' || !mongoose.isValidObjectId(decoded.sub)) {
    throw new AppError(401, 'SESSION_INVALID', 'Your session has expired. Please sign in again.');
  }

  const user = await User.findById(decoded.sub).select('name email').lean();

  if (!user) {
    throw new AppError(401, 'SESSION_INVALID', 'Your session has expired. Please sign in again.');
  }

  req.user = {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };

  next();
}
