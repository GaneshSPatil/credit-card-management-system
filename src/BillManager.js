// BillManager.js
// ---------------------------------------------------------------------------
// The BillManager creates bills and handles payments.

const Bill = require('./Bill');
const Transaction = require('./Transaction');

class BillManager {
  constructor(storage, cardManager, transactionManager) {
    this.storage = storage;
    this.cardManager = cardManager;
    this.transactionManager = transactionManager;
  }

  // Build a bill for a card and save it to a file.
  generateBill(cardId) {
    const card = this.cardManager.getCard(cardId);

    // Keep only the successful purchases for this card (not payments).
    const purchases = this.transactionManager.getAllTransactions().filter(function (t) {
      return t.cardId === cardId && t.isSuccess() && !t.isPayment();
    });

    const bill = new Bill(card, purchases);
    this.storage.writeJson('bills', bill.fileName(), bill.toJSON());
    return bill;
  }

  // Pay money towards a card. This lowers the outstanding amount, raises the
  // available credit, and records a payment transaction.
  payBill(cardId, amount) {
    const card = this.cardManager.getCard(cardId);
    card.pay(amount);
    this.cardManager.save(card);

    const payment = Transaction.success(
      this.transactionManager.nextId(),
      cardId,
      'PAYMENT',
      amount
    );
    this.transactionManager.save(payment);

    return card;
  }
}

module.exports = BillManager;
