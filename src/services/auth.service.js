import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

const BCRYPT_ROUNDS = 12;
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(randomBytes(32).toString('hex'), BCRYPT_ROUNDS);

function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
}

function emailInUseError() {
  return new AppError(409, 'EMAIL_IN_USE', 'An account with this email already exists.');
}

function invalidCredentialsError() {
  return new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
}

export async function registerUser({ name, email, password }) {
  const existingUser = await User.exists({ email });

  if (existingUser) {
    throw emailInUseError();
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  try {
    const user = await User.create({ name, email, passwordHash });
    return toPublicUser(user);
  } catch (error) {
    if (error?.code === 11000) {
      throw emailInUseError();
    }
    throw error;
  }
}

export async function authenticateUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user) {
    await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
    throw invalidCredentialsError();
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    throw invalidCredentialsError();
  }

  return toPublicUser(user);
}
