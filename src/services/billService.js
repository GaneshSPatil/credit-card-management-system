'use strict';

const cardModel = require('../domain/card');
const {
  createTransaction,
  TRANSACTION_STATUS,
  TRANSACTION_TYPE,
} = require('../domain/transaction');
const { NotFoundError } = require('../domain/errors');
const { requirePositiveAmount, round } = require('../utils/money');

/**
 * Billing: generating statements and accepting payments.
 */
function createBillService({ cardRepository, transactionRepository, billRepository }) {
  /** Load a card or throw. */
  async function getCardOrThrow(cardId) {
    const card = await cardRepository.findById(cardId);
    if (!card) throw new NotFoundError(`Card ${cardId} not found`);
    return card;
  }

  /**
   * Generate a statement for a card and write it to the `bills/` directory.
   * The bill lists every successful purchase and the current outstanding amount.
   * @returns {Promise<{ bill: object, filePath: string }>}
   */
  async function generateBill(cardId, { billDate } = {}) {
    const card = await getCardOrThrow(cardId);
    const allTxns = await transactionRepository.findAll();

    const successfulPurchases = allTxns.filter(
      (t) =>
        t.cardId === cardId &&
        t.status === TRANSACTION_STATUS.SUCCESS &&
        t.type === TRANSACTION_TYPE.PURCHASE
    );

    const totalCharged = round(
      successfulPurchases.reduce((sum, t) => sum + t.transactionAmount, 0)
    );

    const bill = {
      cardId: card.cardId,
      cardHolderName: card.cardHolderName,
      creditLimit: card.creditLimit,
      totalOutstandingAmount: card.currentOutstandingAmount,
      availableCredit: card.availableCredit,
      status: card.status,
      transactions: successfulPurchases,
      transactionCount: successfulPurchases.length,
      totalCharged,
      billDate: billDate || new Date().toISOString(),
    };

    const filePath = await billRepository.save(bill);
    return { bill, filePath };
  }

  /**
   * Pay down a card's balance.
   *
   * A payment: reduces the outstanding amount, increases available credit
   * (both handled by the domain model), records a PAYMENT transaction, and
   * persists the updated card.
   * @returns {Promise<{ card: object, transaction: object }>}
   */
  async function payBill(cardId, amount) {
    const value = requirePositiveAmount(amount, 'paymentAmount');
    const card = await getCardOrThrow(cardId);

    const updatedCard = cardModel.pay(card, value);
    await cardRepository.save(updatedCard);

    // The domain caps a payment at the outstanding balance, so record what was
    // actually applied — never more than was owed. This keeps the ledger honest
    // and the recovery integrity check exact.
    const appliedAmount = round(card.currentOutstandingAmount - updatedCard.currentOutstandingAmount);

    const transactionId = await transactionRepository.nextId('TXN');
    const transaction = createTransaction({
      transactionId,
      cardId,
      merchantName: 'PAYMENT',
      transactionAmount: appliedAmount,
      type: TRANSACTION_TYPE.PAYMENT,
      status: TRANSACTION_STATUS.SUCCESS,
    });
    await transactionRepository.save(transaction);

    return { card: updatedCard, transaction };
  }

  return { generateBill, payBill };
}

module.exports = { createBillService };
