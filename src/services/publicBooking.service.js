import { env } from '../config/env.js';
import { Availability } from '../models/Availability.js';
import { Booking } from '../models/Booking.js';
import { BookingLink } from '../models/BookingLink.js';
import { AppError } from '../utils/AppError.js';
import {
  SLOT_MINUTES,
  addMinutesToTime,
  generateSlots,
  getZonedNow,
  isSlotInFuture,
} from '../utils/time.js';

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{32}$/;

function linkNotFoundError() {
  return new AppError(404, 'BOOKING_LINK_NOT_FOUND', 'This booking link does not exist.');
}

function slotUnavailableError() {
  return new AppError(422, 'SLOT_UNAVAILABLE', 'That time is no longer available. Please choose another slot.');
}

async function findLinkByToken(token) {
  if (!TOKEN_PATTERN.test(token)) {
    throw linkNotFoundError();
  }

  const link = await BookingLink.findOne({ token }).populate('user', 'name').lean();

  if (!link || !link.user) {
    throw linkNotFoundError();
  }

  return link;
}

export async function getPublicAvailability(token) {
  const link = await findLinkByToken(token);
  const now = getZonedNow(env.appTimezone);

  const [availabilityDocs, bookings] = await Promise.all([
    Availability.find({ user: link.user._id, date: { $gte: now.date } })
      .sort({ date: 1, startTime: 1 })
      .select('date startTime endTime')
      .lean(),
    Booking.find({ bookingLink: link._id }).select('date startTime').lean(),
  ]);

  const bookedSlots = new Set(bookings.map((booking) => `${booking.date}|${booking.startTime}`));
  const slotsByDate = new Map();

  for (const availability of availabilityDocs) {
    const openSlots = generateSlots(availability.startTime, availability.endTime).filter(
      (slot) =>
        isSlotInFuture(availability.date, slot.startTime, now) &&
        !bookedSlots.has(`${availability.date}|${slot.startTime}`),
    );

    if (openSlots.length > 0) {
      const existingSlots = slotsByDate.get(availability.date) ?? [];
      slotsByDate.set(availability.date, [...existingSlots, ...openSlots]);
    }
  }

  return {
    bookingLink: {
      ownerName: link.user.name,
      timezone: env.appTimezone,
      slotMinutes: SLOT_MINUTES,
    },
    availability: Array.from(slotsByDate, ([date, slots]) => ({ date, slots })),
  };
}

export async function createPublicBooking(token, { date, startTime }) {
  const link = await findLinkByToken(token);
  const now = getZonedNow(env.appTimezone);
  const endTime = addMinutesToTime(startTime, SLOT_MINUTES);

  if (!endTime || !isSlotInFuture(date, startTime, now)) {
    throw slotUnavailableError();
  }

  const hasMatchingAvailability = await Availability.exists({
    user: link.user._id,
    date,
    startTime: { $lte: startTime },
    endTime: { $gte: endTime },
  });

  if (!hasMatchingAvailability) {
    throw slotUnavailableError();
  }

  try {
    const booking = await Booking.create({
      bookingLink: link._id,
      date,
      startTime,
      endTime,
    });

    return {
      id: booking._id.toString(),
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime,
    };
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError(
        409,
        'SLOT_ALREADY_BOOKED',
        'Sorry, that slot was just booked by someone else. Please choose another time.',
      );
    }
    throw error;
  }
}
