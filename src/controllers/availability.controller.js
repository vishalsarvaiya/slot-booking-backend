import { createAvailability } from '../services/availability.service.js';

export async function create(req, res) {
  const availability = await createAvailability(req.user.id, req.body);

  res.status(201).json({
    success: true,
    data: { availability },
  });
}
