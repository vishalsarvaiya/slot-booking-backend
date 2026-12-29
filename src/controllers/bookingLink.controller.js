import { createBookingLink } from '../services/bookingLink.service.js';

export async function create(req, res) {
  const bookingLink = await createBookingLink(req.user.id);

  res.status(201).json({
    success: true,
    data: { bookingLink },
  });
}
