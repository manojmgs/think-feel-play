/**
 * Domain Errors — base hierarchy for all business-rule violations.
 *
 * These are thrown by application services, caught by the error-handler middleware.
 * Infrastructure (routes, adapters) NEVER throws these directly — only domain/application code.
 */

export class DomainError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number = 500,
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class NotFoundError extends DomainError {
  constructor(entity: string, id?: string | number) {
    super(
      id ? `${entity} with id ${id} not found` : `${entity} not found`,
      'NOT_FOUND',
      404,
    );
  }
}

export class AuthorizationError extends DomainError {
  constructor(message = 'You do not have permission to perform this action') {
    super(message, 'FORBIDDEN', 403);
  }
}

export class ValidationError extends DomainError {
  constructor(message: string, public readonly field?: string) {
    super(message, 'VALIDATION_ERROR', 400);
  }
}

export class ConflictError extends DomainError {
  constructor(message: string) {
    super(message, 'CONFLICT', 409);
  }
}

