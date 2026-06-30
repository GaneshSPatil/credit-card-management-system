// TransactionManager.js
// ---------------------------------------------------------------------------
// The TransactionManager processes transactions and saves them.
//
// Important rule: EVERY transaction is saved, whether it succeeds or fails.
// Each one is saved in its own file, and a short summary is added to the
// master list in transaction-records.json.

const Transaction = require('./Transaction');

class TransactionManager {
  // It needs Storage (to save files) and the CardManager (to load/update cards).
  constructor(storage, cardManager) {
    this.storage = storage;
    this.cardManager = cardManager;
  }

  // Work out the next transaction id by looking at the files already on disk.
  // Reading from the files (instead of a counter in memory) means the ids stay
  // correct even after the program is restarted.
  nextId() {
    const files = this.storage.listJsonFiles('transactions');
    let biggest = 0;
    files.forEach(function (fileName) {
      const numberPart = fileName.replace('TXN', '').replace('.json', '');
      const value = parseInt(numberPart, 10);
      if (value > biggest) {
        biggest = value;
      }
    });
    return 'TXN' + String(biggest + 1).padStart(4, '0');
  }

  // Try to make a purchase. Returns the Transaction (SUCCESS or FAILED).
  processTransaction(cardId, merchantName, amount) {
    const card = this.cardManager.getCard(cardId);
    const id = this.nextId();

    // Ask the Card object whether this purchase is allowed.
    let transaction;
    if (card.isBlocked()) {
      transaction = Transaction.failed(id, cardId, merchantName, amount, 'Card is blocked');
    } else if (!card.canCharge(amount)) {
      transaction = Transaction.failed(id, cardId, merchantName, amount, 'Credit limit exceeded');
    } else {
      card.charge(amount);
      this.cardManager.save(card);
      transaction = Transaction.success(id, cardId, merchantName, amount);
    }

    this.save(transaction);
    return transaction;
  }

  // Save a transaction to its own file AND add a summary to the master list.
  save(transaction) {
    this.storage.writeJson('transactions', transaction.transactionId + '.json', transaction.toJSON());

    const records = this.storage.readJson('', 'transaction-records.json') || [];
    records.push({
      transactionId: transaction.transactionId,
      cardId: transaction.cardId,
      amount: transaction.transactionAmount,
      status: transaction.status,
    });
    this.storage.writeJson('', 'transaction-records.json', records);
  }

  // Load every transaction from the transactions folder.
  getAllTransactions() {
    const self = this;
    return this.storage.listJsonFiles('transactions').map(function (fileName) {
      return new Transaction(self.storage.readJson('transactions', fileName));
    });
  }
}

module.exports = TransactionManager;
