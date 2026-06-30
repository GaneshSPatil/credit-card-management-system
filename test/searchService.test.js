'use strict';

const assert = require('assert');

const { withApp, openTestCard } = require('./helpers');

/** Seed a card with a known mix of transactions for searching. */
async function seed(app) {
  await openTestCard(app, { creditLimit: 100000 });
  await app.transactions.processTransaction({
    cardId: 'CC1001',
    merchantName: 'Amazon',
    transactionAmount: 2500,
    transactionDate: '2026-01-10T10:00:00Z',
  });
  await app.transactions.processTransaction({
    cardId: 'CC1001',
    merchantName: 'Amazon Fresh',
    transactionAmount: 800,
    transactionDate: '2026-02-15T10:00:00Z',
  });
  await app.transactions.processTransaction({
    cardId: 'CC1001',
    merchantName: 'Apple',
    transactionAmount: 60000,
    transactionDate: '2026-03-20T10:00:00Z',
  });
}

describe('searchService', () => {
  it('finds a transaction by id', () =>
    withApp(async (app) => {
      await seed(app);
      const results = await app.search({ transactionId: 'TXN0001' });
      assert.strictEqual(results.length, 1);
      assert.strictEqual(results[0].merchantName, 'Amazon');
    }));

  it('matches merchant name case-insensitively as a substring', () =>
    withApp(async (app) => {
      await seed(app);
      const results = await app.search({ merchantName: 'amazon' });
      assert.strictEqual(results.length, 2);
    }));

  it('filters by date range', () =>
    withApp(async (app) => {
      await seed(app);
      const results = await app.search({
        fromDate: '2026-02-01T00:00:00Z',
        toDate: '2026-02-28T23:59:59Z',
      });
      assert.deepStrictEqual(
        results.map((t) => t.merchantName),
        ['Amazon Fresh']
      );
    }));

  it('filters by amount range', () =>
    withApp(async (app) => {
      await seed(app);
      const results = await app.search({ minAmount: 1000, maxAmount: 3000 });
      assert.deepStrictEqual(
        results.map((t) => t.merchantName),
        ['Amazon']
      );
    }));

  it('filters by status', () =>
    withApp(async (app) => {
      await openTestCard(app, { creditLimit: 1000 });
      await app.transactions.processTransaction({
        cardId: 'CC1001',
        merchantName: 'TooBig',
        transactionAmount: 5000,
      });
      const failed = await app.search({ status: 'FAILED' });
      assert.strictEqual(failed.length, 1);
      assert.strictEqual(failed[0].merchantName, 'TooBig');
    }));

  it('returns results sorted newest-first', () =>
    withApp(async (app) => {
      await seed(app);
      const results = await app.search({ cardId: 'CC1001' });
      assert.deepStrictEqual(
        results.map((t) => t.merchantName),
        ['Apple', 'Amazon Fresh', 'Amazon']
      );
    }));
});
