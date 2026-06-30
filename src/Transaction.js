// Transaction.js
// ---------------------------------------------------------------------------
// The Transaction class represents one transaction (one purchase or payment).
// A transaction can be SUCCESS or FAILED. A failed transaction also stores the
// reason it failed.

class Transaction {
  constructor(data) {
    this.transactionId = data.transactionId;
    this.cardId = data.cardId;
    this.merchantName = data.merchantName;
    this.transactionAmount = data.transactionAmount;
    this.transactionDate = data.transactionDate || new Date().toISOString();
    this.status = data.status;
    this.failureReason = data.failureReason || null;
  }

  // Two helper "factory" methods that make creating transactions read nicely.
  // Example:  Transaction.success('TXN0001', 'CC1001', 'Amazon', 2500)
  static success(transactionId, cardId, merchantName, amount) {
    return new Transaction({
      transactionId: transactionId,
      cardId: cardId,
      merchantName: merchantName,
      transactionAmount: amount,
      status: 'SUCCESS',
      failureReason: null,
    });
  }

  static failed(transactionId, cardId, merchantName, amount, reason) {
    return new Transaction({
      transactionId: transactionId,
      cardId: cardId,
      merchantName: merchantName,
      transactionAmount: amount,
      status: 'FAILED',
      failureReason: reason,
    });
  }

  isSuccess() {
    return this.status === 'SUCCESS';
  }

  // Payments are stored with the merchant name "PAYMENT".
  isPayment() {
    return this.merchantName === 'PAYMENT';
  }

  toJSON() {
    return {
      transactionId: this.transactionId,
      cardId: this.cardId,
      merchantName: this.merchantName,
      transactionAmount: this.transactionAmount,
      transactionDate: this.transactionDate,
      status: this.status,
      failureReason: this.failureReason,
    };
  }
}

module.exports = Transaction;
