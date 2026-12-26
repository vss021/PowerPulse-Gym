export class ApiError extends Error {
  constructor(status, code, message, { details, retryAfter, cause } = {}) {
    super(message, { cause });
    this.status = status;
    this.code = code;
    this.details = details;
    this.retryAfter = retryAfter;
  }
}

export const notFound = (message) => new ApiError(404, 'NOT_FOUND', message);

/** Parses untrusted input with a zod schema, or throws a 400 listing the fields. */
export function parseInput(schema, input) {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  throw new ApiError(400, 'VALIDATION_ERROR', 'Some request values are not valid.', {
    details: result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    })),
  });
}

/** The one place errors become responses. Internal messages are logged, not sent. */
export function createErrorHandler(logger) {
  // Express recognises error handlers by their four parameters.
  // eslint-disable-next-line no-unused-vars
  return (err, req, res, next) => {
    if (res.headersSent) {
      res.destroy();
      return;
    }

    let error = err;
    if (!(error instanceof ApiError)) {
      // Malformed URLs (URIError and friends) carry a 4xx status from Express.
      if (err.status === 404) error = notFound('Page not found.');
      else error = err.status >= 400 && err.status < 500
        ? new ApiError(err.status, 'BAD_REQUEST', 'The request could not be understood.')
        : new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong on our side.');
    }
    if (error.status >= 500) {
      logger.error(`${req.method} ${req.path} -> ${error.status} ${error.code}`, err.cause ?? err);
    }
    if (error.retryAfter) res.set('Retry-After', String(error.retryAfter));
    res.removeHeader('Cache-Control');
    res.status(error.status).json({
      error: { code: error.code, message: error.message, details: error.details },
    });
  };
}
