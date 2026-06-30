'use strict';

const { toSummary } = require('../domain/transaction');

const TRANSACTIONS_DIR = 'transactions';
const MASTER_RECORD = 'transaction-records.json';

/**
 * Persistence for transactions.
 *
 * Each transaction is written to its own file `transactions/<id>.json`, and a
 * condensed summary is appended to the master index `transaction-records.json`.
 * Keeping both means: individual records are cheap to fetch by id, and the
 * master file gives a quick overview without opening every file.
 */
function createTransactionRepository(store) {
  const fileFor = (transactionId) => [TRANSACTIONS_DIR, `${transactionId}.json`];

  /** @returns {Promise<object|null>} */
  async function findById(transactionId) {
    return store.readJson(...fileFor(transactionId));
  }

  /** @returns {Promise<object[]>} the full master index of summaries. */
  async function readMaster() {
    return (await store.readJson(MASTER_RECORD)) || [];
  }

  /**
   * Persist a transaction record and append its summary to the master index.
   *
   * The master index is read-modify-write. This system is single-process, so
   * that is safe; a concurrent system would need file locking or an append-only
   * log here.
   */
  async function save(transaction) {
    await store.writeJson(fileFor(transaction.transactionId), transaction);
    const master = await readMaster();
    master.push(toSummary(transaction));
    await store.writeJson(MASTER_RECORD, master);
    return transaction;
  }

  /** @returns {Promise<object[]>} every full transaction record on disk. */
  async function findAll() {
    const ids = await store.list(TRANSACTIONS_DIR, {
      extension: '.json',
      stripExtension: true,
    });
    const txns = await Promise.all(ids.map((id) => findById(id)));
    return txns.filter(Boolean);
  }

  /**
   * Determine the next sequential numeric id for a given prefix by scanning
   * existing files, e.g. `TXN0001` → `TXN0002`. Deriving the counter from disk
   * (rather than an in-memory variable) means ids stay correct across restarts,
   * satisfying the system-recovery requirement.
   * @param {string} prefix - e.g. 'TXN'
   * @param {number} [width] - zero-padding width.
   */
  async function nextId(prefix, width = 4) {
    const ids = await store.list(TRANSACTIONS_DIR, {
      extension: '.json',
      stripExtension: true,
    });
    const max = ids
      .filter((id) => id.startsWith(prefix))
      .map((id) => parseInt(id.slice(prefix.length), 10))
      .filter((n) => Number.isFinite(n))
      .reduce((a, b) => Math.max(a, b), 0);
    return `${prefix}${String(max + 1).padStart(width, '0')}`;
  }

  return { findById, findAll, save, readMaster, nextId };
}

module.exports = { createTransactionRepository, TRANSACTIONS_DIR, MASTER_RECORD };
