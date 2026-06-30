'use strict';

const { ValidationError, BusinessRuleError } = require('./errors');
const { round, requirePositiveAmount, requireNonNegativeAmount } = require('../utils/money');

/**
 * The credit-card domain model.
 *
 * These are *pure* functions: they take a card object and return a new card
 * object, never mutating their input and never touching the file system. That
 * makes the business rules trivial to unit-test and easy to reason about — all
 * I/O lives in the repository/service layers above.
 */

const CARD_STATUS = Object.freeze({ ACTIVE: 'ACTIVE', BLOCKED: 'BLOCKED' });

/** Recompute `availableCredit` so it can never drift from the other fields. */
function withDerivedFields(card) {
  return {
    ...card,
    creditLimit: round(card.creditLimit),
    currentOutstandingAmount: round(card.currentOutstandingAmount),
    availableCredit: round(card.creditLimit - card.currentOutstandingAmount),
  };
}

/**
 * Build a brand-new card from user input.
 * @param {object} input
 * @param {string} input.cardId
 * @param {string} input.cardHolderName
 * @param {number} input.creditLimit
 * @param {string} [input.createdDate] - ISO timestamp; defaults to now.
 * @returns {object} a fully-formed, validated card.
 * @throws {ValidationError}
 */
function createCard({ cardId, cardHolderName, creditLimit, createdDate }) {
  if (!cardId || typeof cardId !== 'string') {
    throw new ValidationError('cardId is required');
  }
  if (!cardHolderName || typeof cardHolderName !== 'string') {
    throw new ValidationError('cardHolderName is required');
  }
  const limit = requirePositiveAmount(creditLimit, 'creditLimit');

  return withDerivedFields({
    cardId,
    cardHolderName,
    creditLimit: limit,
    currentOutstandingAmount: 0,
    status: CARD_STATUS.ACTIVE,
    createdDate: createdDate || new Date().toISOString(),
  });
}

/** Is the card able to accept new charges right now? */
function isActive(card) {
  return card.status === CARD_STATUS.ACTIVE;
}

/** Would a charge of `amount` fit within the remaining available credit? */
function canCharge(card, amount) {
  return round(amount) <= card.availableCredit;
}

/**
 * Apply a successful purchase, increasing the outstanding balance.
 * Callers are expected to have validated the charge first (see {@link canCharge}
 * and {@link isActive}); this enforces the rules defensively as well.
 * @returns {object} the updated card.
 * @throws {BusinessRuleError}
 */
function charge(card, amount) {
  const value = requirePositiveAmount(amount, 'transactionAmount');
  if (!isActive(card)) {
    throw new BusinessRuleError('Card is blocked');
  }
  if (!canCharge(card, value)) {
    throw new BusinessRuleError('Credit limit exceeded');
  }
  return withDerivedFields({
    ...card,
    currentOutstandingAmount: card.currentOutstandingAmount + value,
  });
}

/**
 * Apply a payment, reducing the outstanding balance (never below zero).
 * @returns {object} the updated card.
 * @throws {BusinessRuleError} if there is nothing owed to pay.
 */
function pay(card, amount) {
  const value = requirePositiveAmount(amount, 'paymentAmount');
  if (card.currentOutstandingAmount <= 0) {
    throw new BusinessRuleError('No outstanding balance to pay');
  }
  const applied = Math.min(value, card.currentOutstandingAmount);
  return withDerivedFields({
    ...card,
    currentOutstandingAmount: card.currentOutstandingAmount - applied,
  });
}

/** Return a blocked copy of the card. */
function block(card) {
  return { ...card, status: CARD_STATUS.BLOCKED };
}

/** Return an active copy of the card. */
function unblock(card) {
  return { ...card, status: CARD_STATUS.ACTIVE };
}

module.exports = {
  CARD_STATUS,
  withDerivedFields,
  createCard,
  isActive,
  canCharge,
  charge,
  pay,
  block,
  unblock,
  requireNonNegativeAmount, // re-exported for convenience in tests
};
