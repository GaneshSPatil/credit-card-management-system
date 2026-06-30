// Bill.js
// ---------------------------------------------------------------------------
// The Bill class represents a statement for a card. It works out its own totals
// from the card and the list of successful transactions it is given.

class Bill {
  constructor(card, transactions, billDate) {
    this.cardId = card.cardId;
    this.cardHolderName = card.cardHolderName;
    this.totalOutstandingAmount = card.currentOutstandingAmount;
    this.transactions = transactions.map(function (t) { return t.toJSON(); });
    this.transactionCount = transactions.length;
    this.billDate = billDate || new Date().toISOString();
  }

  // The file name for this bill, e.g. BILL_CC1001_20260630.json
  fileName() {
    const dateStamp = this.billDate.slice(0, 10).replace(/-/g, '');
    return 'BILL_' + this.cardId + '_' + dateStamp + '.json';
  }

  toJSON() {
    return {
      cardId: this.cardId,
      cardHolderName: this.cardHolderName,
      totalOutstandingAmount: this.totalOutstandingAmount,
      transactions: this.transactions,
      transactionCount: this.transactionCount,
      billDate: this.billDate,
    };
  }
}

module.exports = Bill;
