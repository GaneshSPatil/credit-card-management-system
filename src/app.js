'use strict';

const { createFileStore } = require('./infrastructure/fileStore');
const { createCardRepository } = require('./repositories/cardRepository');
const { createTransactionRepository } = require('./repositories/transactionRepository');
const { createBillRepository } = require('./repositories/billRepository');
const { createCardService } = require('./services/cardService');
const { createTransactionService } = require('./services/transactionService');
const { createBillService } = require('./services/billService');
const { createSearchService } = require('./services/searchService');
const { createRecoveryService } = require('./services/recoveryService');
const { DEFAULT_DATA_DIR } = require('./config');

/**
 * Composition root.
 *
 * This is the one place that wires the layers together: a file store, the
 * repositories on top of it, and the services on top of those. Everything is
 * created via factory functions and explicit dependency injection, so the whole
 * graph can be re-created against any directory — which is exactly what the
 * tests do (each gets an isolated temp dir).
 *
 * @param {object} [options]
 * @param {string} [options.dataDir] - base directory for the on-disk database.
 * @returns the assembled application API.
 */
function createApp({ dataDir = DEFAULT_DATA_DIR } = {}) {
  const store = createFileStore(dataDir);

  const cardRepository = createCardRepository(store);
  const transactionRepository = createTransactionRepository(store);
  const billRepository = createBillRepository(store);

  const cards = createCardService({ cardRepository });
  const transactions = createTransactionService({ cardRepository, transactionRepository });
  const bills = createBillService({ cardRepository, transactionRepository, billRepository });
  const searchService = createSearchService({ transactionRepository });
  const recovery = createRecoveryService({ cardRepository, transactionRepository });

  return {
    dataDir,
    cards,
    transactions,
    bills,
    search: searchService.search,
    recovery,
  };
}

module.exports = { createApp };
