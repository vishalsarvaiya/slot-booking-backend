import mongoose from 'mongoose';
import { isHalfHourTime } from '../utils/time.js';

const bookingSchema = new mongoose.Schema(
  {
    bookingLink: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BookingLink',
      required: true,
    },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    startTime: {
      type: String,
      required: true,
      validate: {
        validator: isHalfHourTime,
        message: 'Start time must be on a 30-minute boundary.',
      },
    },
    endTime: {
      type: String,
      required: true,
      validate: {
        validator: isHalfHourTime,
        message: 'End time must be on a 30-minute boundary.',
      },
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

bookingSchema.index({ bookingLink: 1, date: 1, startTime: 1 }, { unique: true });

export const Booking = mongoose.model('Booking', bookingSchema);
