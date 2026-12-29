import { z } from 'zod';
import { isHalfHourTime, isValidDateString, toMinutes } from '../utils/time.js';

const dateSchema = z
  .string({ error: 'Choose a date.' })
  .min(1, 'Choose a date.')
  .refine(isValidDateString, 'Choose a valid date.');

const timeField = (label) =>
  z
    .string({ error: `Choose a ${label}.` })
    .min(1, `Choose a ${label}.`)
    .refine(isHalfHourTime, `Choose a ${label} in 30-minute increments.`);

export const createAvailabilitySchema = z
  .object({
    date: dateSchema,
    startTime: timeField('start time'),
    endTime: timeField('end time'),
  })
  .strict()
  .superRefine((value, context) => {
    if (toMinutes(value.endTime) <= toMinutes(value.startTime)) {
      context.addIssue({
        code: 'custom',
        path: ['endTime'],
        message: 'End time must be after the start time.',
      });
    }
  });

export const createBookingSchema = z
  .object({
    date: dateSchema,
    startTime: timeField('start time'),
  })
  .strict();
