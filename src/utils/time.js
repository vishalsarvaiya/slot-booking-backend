export const SLOT_MINUTES = 30;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function isValidTimeString(value) {
  return typeof value === 'string' && TIME_PATTERN.test(value);
}

export function isHalfHourTime(value) {
  return isValidTimeString(value) && (value.endsWith(':00') || value.endsWith(':30'));
}

export function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function toTimeString(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function addMinutesToTime(time, minutes) {
  const total = toMinutes(time) + minutes;
  if (total >= 24 * 60) {
    return null;
  }
  return toTimeString(total);
}

export function generateSlots(startTime, endTime) {
  const start = toMinutes(startTime);
  const end = toMinutes(endTime);
  const slots = [];

  for (let cursor = start; cursor + SLOT_MINUTES <= end; cursor += SLOT_MINUTES) {
    slots.push({
      startTime: toTimeString(cursor),
      endTime: toTimeString(cursor + SLOT_MINUTES),
    });
  }

  return slots;
}

export function getZonedNow(timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());

  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return {
    date: `${lookup.year}-${lookup.month}-${lookup.day}`,
    time: `${lookup.hour}:${lookup.minute}`,
  };
}

export function isSlotInFuture(date, startTime, now) {
  if (date !== now.date) {
    return date > now.date;
  }
  return startTime > now.time;
}

export function hasFutureSlots(availability, now) {
  if (availability.date > now.date) {
    return true;
  }
  if (availability.date < now.date) {
    return false;
  }

  const lastSlotStart = toMinutes(availability.endTime) - SLOT_MINUTES;
  return lastSlotStart > toMinutes(now.time);
}
