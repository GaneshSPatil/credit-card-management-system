// search.js
// ---------------------------------------------------------------------------
// Searching through transactions.
//
// We read all the transaction files and then keep only the ones that match
// the search options the caller asked for. Any option that is left out is
// simply ignored.
//
// Example:
//   search({ merchantName: 'amazon', status: 'SUCCESS' })

const transactions = require('./transactions');

function search(options) {
  // Start with every transaction, then narrow it down step by step.
  let results = transactions.getAllTransactions();

  if (options.transactionId) {
    results = results.filter(function (t) {
      return t.transactionId === options.transactionId;
    });
  }

  if (options.merchantName) {
    const search = options.merchantName.toLowerCase();
    results = results.filter(function (t) {
      return t.merchantName.toLowerCase().includes(search);
    });
  }

  if (options.status) {
    results = results.filter(function (t) {
      return t.status === options.status;
    });
  }

  if (options.minAmount !== undefined) {
    results = results.filter(function (t) {
      return t.transactionAmount >= options.minAmount;
    });
  }

  if (options.maxAmount !== undefined) {
    results = results.filter(function (t) {
      return t.transactionAmount <= options.maxAmount;
    });
  }

  // Dates are stored as text like "2026-06-30T10:00:00Z".
  // Because that format sorts correctly as text, we can compare them directly.
  if (options.fromDate) {
    results = results.filter(function (t) {
      return t.transactionDate >= options.fromDate;
    });
  }

  if (options.toDate) {
    results = results.filter(function (t) {
      return t.transactionDate <= options.toDate;
    });
  }

  return results;
}

module.exports = {
  search: search,
};
