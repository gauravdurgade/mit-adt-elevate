export class HttpError extends Error {
  constructor(statusCode, code, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    },
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({
      ok: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
  }

  // Prisma known / initialization error mapping
  const prismaCode = err?.code;
  if (prismaCode === 'P2025') {
    return res.status(404).json({
      ok: false,
      error: {
        code: 'RECORD_NOT_FOUND',
        message: 'Requested record was not found.',
      },
    });
  }

  if (prismaCode === 'P2002') {
    return res.status(409).json({
      ok: false,
      error: {
        code: 'DUPLICATE_RECORD',
        message: 'A record with this unique identifier already exists.',
      },
    });
  }

  if (
    err?.name === 'PrismaClientInitializationError' ||
    prismaCode === 'P1000' ||
    prismaCode === 'P1001' ||
    prismaCode === 'P1003'
  ) {
    return res.status(503).json({
      ok: false,
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message:
          'PostgreSQL database is not configured or unreachable. Check DATABASE_URL and migrations.',
      },
    });
  }

  return res.status(500).json({
    ok: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message:
        process.env.NODE_ENV === 'production'
          ? 'An unexpected server error occurred.'
          : err?.message || 'An unexpected server error occurred.',
    },
  });
}
