import mongoose from 'mongoose';

const bookingLinkSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    token: {
      type: String,
      required: true,
      minlength: 32,
      maxlength: 32,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

bookingLinkSchema.index({ token: 1 }, { unique: true });

export const BookingLink = mongoose.model('BookingLink', bookingLinkSchema);
