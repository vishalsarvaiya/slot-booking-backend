import { randomBytes } from 'node:crypto';
import { env } from '../config/env.js';
import { Availability } from '../models/Availability.js';
import { BookingLink } from '../models/BookingLink.js';
import { AppError } from '../utils/AppError.js';
import { getZonedNow, hasFutureSlots } from '../utils/time.js';

export async function createBookingLink(userId) {
  const now = getZonedNow(env.appTimezone);
  const candidates = await Availability.find({
    user: userId,
    $or: [{ date: { $gt: now.date } }, { date: now.date, endTime: { $gt: now.time } }],
  })
    .select('date endTime')
    .lean();

  const hasUpcomingAvailability = candidates.some((availability) => hasFutureSlots(availability, now));

  if (!hasUpcomingAvailability) {
    throw new AppError(
      409,
      'NO_UPCOMING_AVAILABILITY',
      'Add at least one upcoming availability window before generating a link.',
    );
  }

  const token = randomBytes(24).toString('base64url');
  const bookingLink = await BookingLink.create({ user: userId, token });

  return {
    id: bookingLink._id.toString(),
    token: bookingLink.token,
    path: `/book/${bookingLink.token}`,
    createdAt: bookingLink.createdAt.toISOString(),
  };
}
