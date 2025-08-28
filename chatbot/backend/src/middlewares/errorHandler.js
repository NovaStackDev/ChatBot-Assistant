import { StatusCodes } from 'http-status-codes';

// Error class for API errors
export class ApiError extends Error {
  constructor(statusCode, message, isOperational = true, stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

// Error handling middleware
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
  let message = err.message || 'Error interno del servidor';

  // Handle specific error types
  if (err.name === 'ValidationError') {
    statusCode = StatusCodes.BAD_REQUEST;
    message = 'Error de validación';
  } else if (err.code === 'ENOENT') {
    statusCode = StatusCodes.NOT_FOUND;
    message = 'Recurso no encontrado';
  } else if (err.code === 'EACCES' || err.code === 'EPERM') {
    statusCode = StatusCodes.FORBIDDEN;
    message = 'Permiso denegado para acceder al recurso';
  } else if (err.code === 'ECONNREFUSED') {
    statusCode = StatusCodes.SERVICE_UNAVAILABLE;
    message = 'Servicio no disponible';
  }

  // Log the error for debugging
  const timestamp = new Date().toISOString();
  const errorDetails = {
    timestamp,
    status: statusCode,
    error: StatusCodes[statusCode],
    message: message,
    path: req.originalUrl,
    method: req.method,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  };

  console.error(`[${timestamp}] ${req.method} ${req.originalUrl}`, errorDetails);

  // Don't leak error details in production
  const response = {
    status: 'error',
    message: statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'Error interno del servidor'
      : message,
    ...(process.env.NODE_ENV !== 'production' && {
      error: errorDetails.error,
      ...(err.errors && { errors: err.errors }),
      ...(err.stack && { stack: err.stack })
    })
  };

  res.status(statusCode).json(response);
};

// 404 Not Found handler
export const notFoundHandler = (req, res, next) => {
  const error = new ApiError(
    StatusCodes.NOT_FOUND,
    `La ruta ${req.originalUrl} no fue encontrada`
  );
  next(error);
};

// Async handler wrapper to catch async/await errors
export function asyncHandler(fn) {
  return function (req, res, next) {
    return Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export default {
  errorHandler,
  notFoundHandler,
  asyncHandler,
  ApiError
};
