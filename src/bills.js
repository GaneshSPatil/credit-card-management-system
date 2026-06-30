// bills.js
// ---------------------------------------------------------------------------
// Generating a bill (statement) for a card, and paying a bill.

const storage = require('./storage');
const cards = require('./cards');
const transactions = require('./transactions');

// Build a bill for a card and save it to a file like:
//   data/bills/BILL_CC1001_20260630.json
function generateBill(cardId) {
  const card = cards.getCard(cardId);
  const all = transactions.getAllTransactions();

  // Keep only the successful purchases for this card.
  // (Payments use the merchant name "PAYMENT", so we leave those out.)
  const successfulTransactions = all.filter(function (t) {
    return t.cardId === cardId
      && t.status === 'SUCCESS'
      && t.merchantName !== 'PAYMENT';
  });

  const bill = {
    cardId: card.cardId,
    cardHolderName: card.cardHolderName,
    totalOutstandingAmount: card.currentOutstandingAmount,
    transactions: successfulTransactions,
    transactionCount: successfulTransactions.length,
    billDate: new Date().toISOString(),
  };

  // Turn today's date into something like "20260630" for the file name.
  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const fileName = 'BILL_' + cardId + '_' + dateStamp + '.json';

  storage.writeJson('bills', fileName, bill);
  return bill;
}

// Pay money towards a card's outstanding balance.
// This lowers the outstanding amount, raises the available credit, and records
// a payment transaction.
function payBill(cardId, amount) {
  const card = cards.getCard(cardId);

  card.currentOutstandingAmount = card.currentOutstandingAmount - amount;
  // Never let the balance go below zero.
  if (card.currentOutstandingAmount < 0) {
    card.currentOutstandingAmount = 0;
  }
  cards.saveCard(card); // this also recalculates availableCredit

  // Record the payment as a transaction so it shows up in the history.
  const payment = {
    transactionId: transactions.getNextTransactionId(),
    cardId: cardId,
    merchantName: 'PAYMENT',
    transactionAmount: amount,
    transactionDate: new Date().toISOString(),
    status: 'SUCCESS',
    failureReason: null,
  };
  transactions.saveTransaction(payment);

  return card;
}

module.exports = {
  generateBill: generateBill,
  payBill: payBill,
};
