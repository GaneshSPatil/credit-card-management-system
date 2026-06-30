'use strict';

const cardModel = require('../domain/card');
const {
  createTransaction,
  TRANSACTION_STATUS,
  TRANSACTION_TYPE,
} = require('../domain/transaction');
const { NotFoundError } = require('../domain/errors');
const { requirePositiveAmount } = require('../utils/money');

/**
 * The core of the system: processing a purchase against a card.
 *
 * The key design rule from the spec is that *every* attempt — success or
 * failure — must be recorded. So this service never throws on a declined
 * charge; instead it records a FAILED transaction with a reason and returns it.
 * Genuinely exceptional cases (the card doesn't exist, the amount is malformed)
 * still throw, because those are programming/usage errors, not business
 * outcomes to be logged against the card.
 */
function createTransactionService({ cardRepository, transactionRepository }) {
  /**
   * Attempt a purchase.
   * @param {object} input
   * @param {string} input.cardId
   * @param {string} input.merchantName
   * @param {number} input.transactionAmount
   * @param {string} [input.transactionDate]
   * @returns {Promise<object>} the recorded transaction (SUCCESS or FAILED).
   * @throws {NotFoundError} if the card does not exist.
   * @throws {ValidationError} if the amount is not a positive number.
   */
  async function processTransaction({
    cardId,
    merchantName,
    transactionAmount,
    transactionDate,
  }) {
    // Validate inputs up front — a malformed amount is a usage error, not a
    // business decline, so we surface it rather than recording a bogus failure.
    const amount = requirePositiveAmount(transactionAmount, 'transactionAmount');

    const card = await cardRepository.findById(cardId);
    if (!card) throw new NotFoundError(`Card ${cardId} not found`);

    const transactionId = await transactionRepository.nextId('TXN');
    const base = {
      transactionId,
      cardId,
      merchantName,
      transactionAmount: amount,
      type: TRANSACTION_TYPE.PURCHASE,
      transactionDate,
    };

    // Decide the outcome using pure domain checks, then persist accordingly.
    const declineReason = evaluateDecline(card, amount);
    if (declineReason) {
      return record({ ...base, status: TRANSACTION_STATUS.FAILED, failureReason: declineReason });
    }

    const chargedCard = cardModel.charge(card, amount);
    await cardRepository.save(chargedCard);
    return record({ ...base, status: TRANSACTION_STATUS.SUCCESS });
  }

  /**
   * @returns {string|null} the decline reason, or null if the charge is allowed.
   */
  function evaluateDecline(card, amount) {
    if (!cardModel.isActive(card)) return 'Card is blocked';
    if (!cardModel.canCharge(card, amount)) return 'Credit limit exceeded';
    return null;
  }

  /** Build and persist a transaction record. */
  async function record(fields) {
    const txn = createTransaction(fields);
    return transactionRepository.save(txn);
  }

  return { processTransaction };
}

module.exports = { createTransactionService };
