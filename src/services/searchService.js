'use strict';

/**
 * Transaction search.
 *
 * Per the spec, results are produced by reading the transaction files from disk
 * — there is no in-memory database. Each call loads the records and applies the
 * provided filters. The filters are composed as a list of predicates, so adding
 * a new search dimension later is a one-line change.
 */
function createSearchService({ transactionRepository }) {
  /**
   * Search transactions.
   * @param {object} [criteria]
   * @param {string} [criteria.transactionId] - exact match.
   * @param {string} [criteria.cardId] - exact match.
   * @param {string} [criteria.merchantName] - case-insensitive substring match.
   * @param {string} [criteria.status] - exact match (SUCCESS / FAILED).
   * @param {string} [criteria.fromDate] - inclusive ISO lower bound.
   * @param {string} [criteria.toDate] - inclusive ISO upper bound.
   * @param {number} [criteria.minAmount] - inclusive lower bound.
   * @param {number} [criteria.maxAmount] - inclusive upper bound.
   * @returns {Promise<object[]>} matching transactions, newest first.
   */
  async function search(criteria = {}) {
    const predicates = buildPredicates(criteria);
    const all = await transactionRepository.findAll();

    return all
      .filter((txn) => predicates.every((p) => p(txn)))
      .sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate));
  }

  /** Translate a criteria object into a list of predicate functions. */
  function buildPredicates(criteria) {
    const predicates = [];

    if (criteria.transactionId) {
      predicates.push((t) => t.transactionId === criteria.transactionId);
    }
    if (criteria.cardId) {
      predicates.push((t) => t.cardId === criteria.cardId);
    }
    if (criteria.merchantName) {
      const needle = criteria.merchantName.toLowerCase();
      predicates.push((t) => (t.merchantName || '').toLowerCase().includes(needle));
    }
    if (criteria.status) {
      predicates.push((t) => t.status === criteria.status);
    }
    if (criteria.fromDate) {
      const from = new Date(criteria.fromDate).getTime();
      predicates.push((t) => new Date(t.transactionDate).getTime() >= from);
    }
    if (criteria.toDate) {
      const to = new Date(criteria.toDate).getTime();
      predicates.push((t) => new Date(t.transactionDate).getTime() <= to);
    }
    if (criteria.minAmount != null) {
      predicates.push((t) => t.transactionAmount >= criteria.minAmount);
    }
    if (criteria.maxAmount != null) {
      predicates.push((t) => t.transactionAmount <= criteria.maxAmount);
    }

    return predicates;
  }

  return { search };
}

module.exports = { createSearchService };
