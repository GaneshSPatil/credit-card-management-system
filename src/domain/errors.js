'use strict';

/**
 * Domain-specific error types.
 *
 * Using dedicated error classes (instead of throwing plain `Error`s or
 * returning magic strings) lets callers distinguish *why* an operation failed
 * and react accordingly — e.g. map a {@link ValidationError} to HTTP 400 and a
 * {@link NotFoundError} to HTTP 404 in a future API layer.
 */

/** Base class so callers can `catch (err) { if (err instanceof DomainError) ... }`. */
class DomainError extends Error {
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
    // Maintains a clean stack trace in V8 (Node).
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

/** Input failed a structural or value-range check (bad amount, missing field, …). */
class ValidationError extends DomainError {}

/** A referenced entity (card, transaction) does not exist on disk. */
class NotFoundError extends DomainError {}

/**
 * The request was well-formed but violates a business rule
 * (e.g. charging a blocked card, exceeding the credit limit).
 */
class BusinessRuleError extends DomainError {}

module.exports = {
  DomainError,
  ValidationError,
  NotFoundError,
  BusinessRuleError,
};
