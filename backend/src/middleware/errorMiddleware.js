export const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

function buildErrorResponse(err) {
  const isProduction = process.env.NODE_ENV === "production";

  let statusCode =
    err.statusCode && err.statusCode >= 400 && err.statusCode < 600
      ? err.statusCode
      : err.status && err.status >= 400 && err.status < 600
        ? err.status
        : 500;

  let code = undefined;
  let message = err.message || "Internal server error";
  let errors = undefined;

  if (err.name === "ValidationError") {
    statusCode = 400;
    code = "VALIDATION_ERROR";

    const fieldErrors = {};
    if (err.errors && typeof err.errors === "object") {
      for (const [field, detail] of Object.entries(err.errors)) {
        fieldErrors[field] = detail?.message || "Invalid value.";
      }
    }

    errors = Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined;

    const summary = errors ? Object.values(errors).join(" ") : "Validation failed.";

    message = summary;
  } else if (err.name === "CastError") {
    statusCode = 400;

    if (err.kind === "ObjectId" || err.path === "_id") {
      code = "INVALID_ID";
      message = "Invalid identifier.";
    } else {
      code = "INVALID_VALUE";
      message = `Invalid value for ${err.path || "field"}.`;
    }
  } else if (err.code === 11000) {
    statusCode = 409;
    code = "DUPLICATE";

    const fields = err.keyValue ? Object.keys(err.keyValue) : [];
    message =
      fields.length > 0
        ? `A record with this ${fields.join(", ")} already exists.`
        : "A duplicate record already exists.";
  } else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    code = "INVALID_TOKEN";
    message = "Invalid authentication token.";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    code = "TOKEN_EXPIRED";
    message = "Authentication token has expired.";
  } else if (err.type === "entity.too.large") {
    statusCode = 413;
    code = "PAYLOAD_TOO_LARGE";
    message = "Request payload is too large.";
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    code = "INVALID_JSON";
    message = "Invalid JSON in request body.";
  }

  if (isProduction && statusCode >= 500) {
    message = "Internal server error";
  }

  return { statusCode, code, message, errors };
}

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const { statusCode, code, message, errors } = buildErrorResponse(err);

  if (statusCode >= 500) {
    console.error("[error]", err.stack || err.message || err);
  }

  const payload = {
    success: false,
    message,
  };

  if (code) payload.code = code;
  if (errors) payload.errors = errors;

  return res.status(statusCode).json(payload);
};
