'use strict';

const { TRANSACTION_STATUS, TRANSACTION_TYPE } = require('../domain/transaction');
const { round } = require('../utils/money');

/**
 * System recovery / integrity.
 *
 * Because the file system *is* the database, "reconstructing state on startup"
 * simply means reading the files back — there is no separate in-memory state to
 * rebuild. What's genuinely useful is an *integrity check*: independently
 * recompute each card's outstanding balance from its transaction history and
 * compare it to the stored value, so corruption or manual edits are caught.
 */
function createRecoveryService({ cardRepository, transactionRepository }) {
  /**
   * Load the full application state from disk.
   * @returns {Promise<{ cards: object[], transactions: object[] }>}
   */
  async function loadState() {
    const [cards, transactions] = await Promise.all([
      cardRepository.findAll(),
      transactionRepository.findAll(),
    ]);
    return { cards, transactions };
  }

  /**
   * Recompute the expected outstanding balance for every card from its
   * successful transactions (purchases add, payments subtract) and report any
   * card whose stored balance disagrees.
   * @returns {Promise<{ consistent: boolean, discrepancies: object[] }>}
   */
  async function checkIntegrity() {
    const { cards, transactions } = await loadState();

    const expectedByCard = new Map(cards.map((c) => [c.cardId, 0]));
    for (const txn of transactions) {
      if (txn.status !== TRANSACTION_STATUS.SUCCESS) continue;
      if (!expectedByCard.has(txn.cardId)) continue;
      const sign = txn.type === TRANSACTION_TYPE.PAYMENT ? -1 : 1;
      expectedByCard.set(
        txn.cardId,
        expectedByCard.get(txn.cardId) + sign * txn.transactionAmount
      );
    }

    const discrepancies = [];
    for (const card of cards) {
      // Outstanding can never be negative (payments are capped at the balance).
      const expected = round(Math.max(0, expectedByCard.get(card.cardId)));
      if (expected !== card.currentOutstandingAmount) {
        discrepancies.push({
          cardId: card.cardId,
          stored: card.currentOutstandingAmount,
          expected,
        });
      }
    }

    return { consistent: discrepancies.length === 0, discrepancies };
  }

  return { loadState, checkIntegrity };
}

module.exports = { createRecoveryService };
