import { env } from '../config/env.js';
import { Availability } from '../models/Availability.js';
import { AppError } from '../utils/AppError.js';
import { getZonedNow, hasFutureSlots } from '../utils/time.js';

function overlapError() {
  return new AppError(
    409,
    'AVAILABILITY_OVERLAP',
    'This time range overlaps another availability window on that date.',
  );
}

export async function createAvailability(userId, { date, startTime, endTime }) {
  const now = getZonedNow(env.appTimezone);

  if (!hasFutureSlots({ date, endTime }, now)) {
    throw new AppError(422, 'AVAILABILITY_DATE_PAST', 'Choose a date and time that has not already passed.');
  }

  const overlaps = await Availability.exists({
    user: userId,
    date,
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  });

  if (overlaps) {
    throw overlapError();
  }

  try {
    const availability = await Availability.create({ user: userId, date, startTime, endTime });

    return {
      id: availability._id.toString(),
      date: availability.date,
      startTime: availability.startTime,
      endTime: availability.endTime,
    };
  } catch (error) {
    if (error?.code === 11000) {
      throw overlapError();
    }
    throw error;
  }
}
