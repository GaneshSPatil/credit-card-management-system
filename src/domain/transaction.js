'use strict';

const { round } = require('../utils/money');

/**
 * The transaction domain model.
 *
 * A transaction is an immutable record of an attempt to move money against a
 * card. Both successful and failed attempts are recorded — failures carry a
 * `failureReason` so the history is fully auditable.
 */

const TRANSACTION_STATUS = Object.freeze({ SUCCESS: 'SUCCESS', FAILED: 'FAILED' });

/** Distinguishes a customer purchase from a bill payment in the ledger. */
const TRANSACTION_TYPE = Object.freeze({ PURCHASE: 'PURCHASE', PAYMENT: 'PAYMENT' });

/**
 * Construct a transaction record.
 * @param {object} input
 * @param {string} input.transactionId
 * @param {string} input.cardId
 * @param {string} input.merchantName
 * @param {number} input.transactionAmount
 * @param {string} input.status - one of {@link TRANSACTION_STATUS}.
 * @param {string} [input.type] - one of {@link TRANSACTION_TYPE}; defaults PURCHASE.
 * @param {string|null} [input.failureReason] - required when status is FAILED.
 * @param {string} [input.transactionDate] - ISO timestamp; defaults to now.
 * @returns {object} the transaction record.
 */
function createTransaction({
  transactionId,
  cardId,
  merchantName,
  transactionAmount,
  status,
  type = TRANSACTION_TYPE.PURCHASE,
  failureReason = null,
  transactionDate,
}) {
  return {
    transactionId,
    cardId,
    merchantName,
    transactionAmount: round(transactionAmount),
    type,
    status,
    failureReason: status === TRANSACTION_STATUS.FAILED ? failureReason : null,
    transactionDate: transactionDate || new Date().toISOString(),
  };
}

/** Condensed view stored in the master `transaction-records.json` index. */
function toSummary(transaction) {
  return {
    transactionId: transaction.transactionId,
    cardId: transaction.cardId,
    amount: transaction.transactionAmount,
    status: transaction.status,
  };
}

module.exports = {
  TRANSACTION_STATUS,
  TRANSACTION_TYPE,
  createTransaction,
  toSummary,
};
