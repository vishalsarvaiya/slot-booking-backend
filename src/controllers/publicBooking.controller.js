import { createPublicBooking, getPublicAvailability } from '../services/publicBooking.service.js';

export async function getBookingLink(req, res) {
  const data = await getPublicAvailability(req.params.token);

  res.status(200).json({
    success: true,
    data,
  });
}

export async function createBooking(req, res) {
  const booking = await createPublicBooking(req.params.token, req.body);

  res.status(201).json({
    success: true,
    data: { booking },
  });
}
