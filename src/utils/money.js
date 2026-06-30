'use strict';

const { ValidationError } = require('../domain/errors');

/**
 * Money helpers.
 *
 * JavaScript numbers are IEEE-754 doubles, so naive arithmetic on currency
 * (`0.1 + 0.2 !== 0.3`) drifts. We keep amounts as numbers for simplicity but
 * round every computed value to 2 decimal places at the boundaries, which is
 * sufficient and predictable for this domain.
 */

/** Round to 2 decimal places, avoiding floating-point drift. */
function round(amount) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/**
 * Validate that a value is a usable, strictly-positive monetary amount.
 * @param {number} amount
 * @param {string} [label] - field name used in the error message.
 * @returns {number} the rounded amount.
 * @throws {ValidationError}
 */
function requirePositiveAmount(amount, label = 'amount') {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    throw new ValidationError(`${label} must be a finite number`);
  }
  if (amount <= 0) {
    throw new ValidationError(`${label} must be greater than zero`);
  }
  return round(amount);
}

/**
 * Validate a non-negative amount (used for limits, balances, …).
 * @param {number} amount
 * @param {string} [label]
 * @returns {number} the rounded amount.
 * @throws {ValidationError}
 */
function requireNonNegativeAmount(amount, label = 'amount') {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    throw new ValidationError(`${label} must be a finite number`);
  }
  if (amount < 0) {
    throw new ValidationError(`${label} must not be negative`);
  }
  return round(amount);
}

module.exports = { round, requirePositiveAmount, requireNonNegativeAmount };
