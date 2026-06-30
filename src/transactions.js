// transactions.js
// ---------------------------------------------------------------------------
// Processing transactions against a card.
//
// Important rule from the assignment: EVERY transaction is saved to a file,
// whether it succeeds or fails. A failed transaction also stores the reason.
//
// Each transaction is saved in its own file, e.g. data/transactions/TXN0001.json
// We also keep a summary of all transactions in data/transaction-records.json

const storage = require('./storage');
const cards = require('./cards');

// Work out the next transaction id by looking at the files already on disk.
// We find the biggest number used so far and add one. Reading from the files
// (instead of a variable in memory) means the ids stay correct even after the
// program is restarted.
function getNextTransactionId() {
  const files = storage.listJsonFiles('transactions');
  let biggest = 0;

  files.forEach(function (fileName) {
    // turn "TXN0007.json" into the number 7
    const numberPart = fileName.replace('TXN', '').replace('.json', '');
    const value = parseInt(numberPart, 10);
    if (value > biggest) {
      biggest = value;
    }
  });

  const nextNumber = biggest + 1;
  // padStart adds zeros in front, so 1 becomes "0001"
  return 'TXN' + String(nextNumber).padStart(4, '0');
}

// Try to make a purchase on a card.
// Returns the transaction record (which may be SUCCESS or FAILED).
function processTransaction(cardId, merchantName, amount) {
  const card = cards.getCard(cardId);

  let status = 'SUCCESS';
  let failureReason = null;

  // Check the rules. If any rule fails, the transaction fails (but is still saved).
  if (card.status === 'BLOCKED') {
    status = 'FAILED';
    failureReason = 'Card is blocked';
  } else if (amount > card.availableCredit) {
    status = 'FAILED';
    failureReason = 'Credit limit exceeded';
  }

  // Only change the card balance when the transaction succeeds.
  if (status === 'SUCCESS') {
    card.currentOutstandingAmount = card.currentOutstandingAmount + amount;
    cards.saveCard(card);
  }

  const transaction = {
    transactionId: getNextTransactionId(),
    cardId: cardId,
    merchantName: merchantName,
    transactionAmount: amount,
    transactionDate: new Date().toISOString(),
    status: status,
    failureReason: failureReason,
  };

  saveTransaction(transaction);
  return transaction;
}

// Save a transaction to its own file AND add a short summary to the master list.
function saveTransaction(transaction) {
  storage.writeJson('transactions', transaction.transactionId + '.json', transaction);
  addToMasterRecord(transaction);
}

// The master record is one file with a short summary of every transaction.
function addToMasterRecord(transaction) {
  // Read the existing list, or start a new empty list if there isn't one yet.
  const records = storage.readJson('', 'transaction-records.json') || [];

  records.push({
    transactionId: transaction.transactionId,
    cardId: transaction.cardId,
    amount: transaction.transactionAmount,
    status: transaction.status,
  });

  storage.writeJson('', 'transaction-records.json', records);
}

// Read every transaction from the transactions folder.
function getAllTransactions() {
  const files = storage.listJsonFiles('transactions');
  return files.map(function (fileName) {
    return storage.readJson('transactions', fileName);
  });
}

module.exports = {
  getNextTransactionId: getNextTransactionId,
  processTransaction: processTransaction,
  saveTransaction: saveTransaction,
  getAllTransactions: getAllTransactions,
};
