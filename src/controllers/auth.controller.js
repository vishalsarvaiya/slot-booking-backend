import { env } from '../config/env.js';
import { authenticateUser, registerUser } from '../services/auth.service.js';
import { createSessionToken } from '../services/session.service.js';
import { clearSessionCookie, setSessionCookie } from '../utils/cookies.js';
import { SLOT_MINUTES } from '../utils/time.js';

function sessionMeta() {
  return {
    timezone: env.appTimezone,
    slotMinutes: SLOT_MINUTES,
  };
}

export async function register(req, res) {
  const user = await registerUser(req.body);
  setSessionCookie(res, createSessionToken(user.id));

  res.status(201).json({
    success: true,
    data: { user, meta: sessionMeta() },
  });
}

export async function login(req, res) {
  const user = await authenticateUser(req.body);
  setSessionCookie(res, createSessionToken(user.id));

  res.status(200).json({
    success: true,
    data: { user, meta: sessionMeta() },
  });
}

export function logout(req, res) {
  clearSessionCookie(res);

  res.status(200).json({
    success: true,
    data: null,
  });
}

export function getCurrentUser(req, res) {
  res.status(200).json({
    success: true,
    data: { user: req.user, meta: sessionMeta() },
  });
}
