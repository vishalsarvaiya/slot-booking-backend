import { AppError } from '../utils/AppError.js';

export function apiNotFound(req, res, next) {
  next(new AppError(404, 'ROUTE_NOT_FOUND', 'The requested resource was not found.'));
}

export function notFound(req, res, next) {
  next(new AppError(404, 'ROUTE_NOT_FOUND', 'The requested page was not found.'));
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof AppError) {
    const payload = {
      code: error.code,
      message: error.message,
    };

    if (error.details) {
      payload.details = error.details;
    }

    return res.status(error.statusCode).json({ success: false, error: payload });
  }

  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON.' },
    });
  }

  if (error?.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large.' },
    });
  }

  if (error?.name === 'ValidationError') {
    return res.status(422).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Please check the submitted information.' },
    });
  }

  if (error?.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_REQUEST', message: 'The request contains an invalid value.' },
    });
  }

  if (error?.code === 11000) {
    return res.status(409).json({
      success: false,
      error: { code: 'CONFLICT', message: 'That record already exists.' },
    });
  }

  console.error(`[${req.method} ${req.originalUrl}]`, error);

  return res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on our end. Please try again.' },
  });
}
