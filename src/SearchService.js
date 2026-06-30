// SearchService.js
// ---------------------------------------------------------------------------
// The SearchService searches through the saved transactions.
//
// It reads all the transactions and then keeps only the ones that match the
// options it is given. Any option that is left out is simply ignored.
//
// Example:
//   searchService.search({ merchantName: 'amazon', status: 'SUCCESS' })

class SearchService {
  constructor(transactionManager) {
    this.transactionManager = transactionManager;
  }

  search(options) {
    // Start with every transaction, then narrow it down step by step.
    let results = this.transactionManager.getAllTransactions();

    if (options.transactionId) {
      results = results.filter(function (t) {
        return t.transactionId === options.transactionId;
      });
    }

    if (options.merchantName) {
      const text = options.merchantName.toLowerCase();
      results = results.filter(function (t) {
        return t.merchantName.toLowerCase().includes(text);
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

    // Dates are stored as text like "2026-06-30T10:00:00Z", which sorts
    // correctly as text, so we can compare the strings directly.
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
}

module.exports = SearchService;
