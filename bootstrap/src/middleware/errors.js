// ============================================================
// Custom Error Classes
// ============================================================

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.name = this.constructor.name;
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource', id) {
    super(id ? `${resource} with id '${id}' not found` : `${resource} not found`, 404);
  }
}

class ConflictError extends AppError {
  constructor(message) {
    super(message, 409);
  }
}

class ValidationError extends AppError {
  constructor(errors) {
    super('Validation failed', 400);
    this.errors = errors;
  }
}

module.exports = { AppError, NotFoundError, ConflictError, ValidationError };
