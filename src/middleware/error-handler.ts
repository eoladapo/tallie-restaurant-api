import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: object
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: object) {
    super(400, 'VALIDATION_ERROR', message, details);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, 'RESOURCE_NOT_FOUND', `${resource} not found`);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message: string, details?: object) {
    super(409, 'CONFLICT', message, details);
    this.name = 'ConflictError';
  }
}

export class OutsideOperatingHoursError extends AppError {
  constructor(openingTime: string, closingTime: string) {
    super(400, 'OUTSIDE_OPERATING_HOURS', 'Reservation is outside operating hours', {
      operating_hours: { opening: openingTime, closing: closingTime },
    });
    this.name = 'OutsideOperatingHoursError';
  }
}

export class PeakHoursDurationError extends AppError {
  constructor(maxDuration: number) {
    super(400, 'PEAK_HOURS_DURATION_EXCEEDED', `Maximum duration during peak hours is ${maxDuration} minutes`, {
      max_duration: maxDuration,
    });
    this.name = 'PeakHoursDurationError';
  }
}

export class NoAvailableTablesError extends AppError {
  constructor() {
    super(409, 'NO_AVAILABLE_TABLES', 'No tables available for the requested time slot');
    this.name = 'NoAvailableTablesError';
  }
}

export class DuplicateResourceError extends AppError {
  constructor(resource: string) {
    super(409, 'DUPLICATE_RESOURCE', `${resource} already exists`);
    this.name = 'DuplicateResourceError';
  }
}

export class ReservationConflictError extends AppError {
  constructor(tableId?: string) {
    super(
      409,
      'RESERVATION_CONFLICT',
      'This table is already booked for the requested time slot. Please choose a different time or table.',
      tableId ? { table_id: tableId } : undefined
    );
    this.name = 'ReservationConflictError';
  }
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  logger.error('Error:', { message: err.message, stack: err.stack });

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    });
  }

  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    },
  });
}
