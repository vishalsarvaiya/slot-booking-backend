import mongoose from 'mongoose';
import { isHalfHourTime, toMinutes } from '../utils/time.js';

const availabilitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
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
      validate: [
        {
          validator: isHalfHourTime,
          message: 'End time must be on a 30-minute boundary.',
        },
        {
          validator(value) {
            return toMinutes(value) > toMinutes(this.startTime);
          },
          message: 'End time must be after start time.',
        },
      ],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

availabilitySchema.index({ user: 1, date: 1, startTime: 1 }, { unique: true });

export const Availability = mongoose.model('Availability', availabilitySchema);
