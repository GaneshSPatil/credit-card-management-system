'use strict';

const assert = require('assert');
const fs = require('fs').promises;
const path = require('path');

const { withApp, makeApp, cleanup, openTestCard } = require('./helpers');
const { createApp } = require('../src/app');

describe('recoveryService', () => {
  it('reconstructs state from disk in a brand-new app instance', async () => {
    const { app, dataDir } = await makeApp();
    try {
      await openTestCard(app, { creditLimit: 10000 });
      await app.transactions.processTransaction({
        cardId: 'CC1001',
        merchantName: 'Amazon',
        transactionAmount: 2500,
      });

      // Simulate a restart: a fresh app pointed at the same directory must see
      // all the previously-persisted data, with no in-memory state carried over.
      const restarted = createApp({ dataDir });
      const { cards, transactions } = await restarted.recovery.loadState();
      assert.strictEqual(cards.length, 1);
      assert.strictEqual(transactions.length, 1);
      assert.strictEqual(cards[0].currentOutstandingAmount, 2500);

      // Ids continue correctly after restart (derived from disk, not memory).
      const next = await restarted.transactions.processTransaction({
        cardId: 'CC1001',
        merchantName: 'Apple',
        transactionAmount: 100,
      });
      assert.strictEqual(next.transactionId, 'TXN0002');
    } finally {
      await cleanup(dataDir);
    }
  });

  it('reports a consistent system after normal operations', () =>
    withApp(async (app) => {
      await openTestCard(app, { creditLimit: 10000 });
      await app.transactions.processTransaction({
        cardId: 'CC1001',
        merchantName: 'Amazon',
        transactionAmount: 2500,
      });
      await app.bills.payBill('CC1001', 500);

      const result = await app.recovery.checkIntegrity();
      assert.strictEqual(result.consistent, true);
      assert.strictEqual(result.discrepancies.length, 0);
    }));

  it('detects a card whose stored balance was corrupted on disk', () =>
    withApp(async (app, { dataDir }) => {
      await openTestCard(app, { creditLimit: 10000 });
      await app.transactions.processTransaction({
        cardId: 'CC1001',
        merchantName: 'Amazon',
        transactionAmount: 2500,
      });

      // Tamper with the card file directly to simulate corruption.
      const cardFile = path.join(dataDir, 'cards', 'CC1001.json');
      const card = JSON.parse(await fs.readFile(cardFile, 'utf8'));
      card.currentOutstandingAmount = 9999;
      await fs.writeFile(cardFile, JSON.stringify(card));

      const result = await app.recovery.checkIntegrity();
      assert.strictEqual(result.consistent, false);
      assert.strictEqual(result.discrepancies[0].cardId, 'CC1001');
      assert.strictEqual(result.discrepancies[0].expected, 2500);
    }));
});
