'use strict';

const assert = require('assert');
const fs = require('fs').promises;
const path = require('path');

const { withApp, openTestCard } = require('./helpers');
const { NotFoundError, ValidationError } = require('../src/domain/errors');

describe('transactionService', () => {
  it('processes a successful purchase and updates the card', () =>
    withApp(async (app, { dataDir }) => {
      await openTestCard(app);
      const txn = await app.transactions.processTransaction({
        cardId: 'CC1001',
        merchantName: 'Amazon',
        transactionAmount: 2500,
      });

      assert.strictEqual(txn.status, 'SUCCESS');
      assert.strictEqual(txn.transactionId, 'TXN0001');

      const card = await app.cards.getCard('CC1001');
      assert.strictEqual(card.currentOutstandingAmount, 2500);
      assert.strictEqual(card.availableCredit, 47500);

      // Transaction file and master record must both exist.
      const file = path.join(dataDir, 'transactions', 'TXN0001.json');
      assert.ok(await fs.readFile(file, 'utf8'));
      const master = JSON.parse(
        await fs.readFile(path.join(dataDir, 'transaction-records.json'), 'utf8')
      );
      assert.strictEqual(master.length, 1);
      assert.strictEqual(master[0].status, 'SUCCESS');
    }));

  it('records a FAILED transaction when the limit is exceeded', () =>
    withApp(async (app) => {
      await openTestCard(app, { creditLimit: 1000 });
      const txn = await app.transactions.processTransaction({
        cardId: 'CC1001',
        merchantName: 'Ferrari',
        transactionAmount: 5000,
      });

      assert.strictEqual(txn.status, 'FAILED');
      assert.strictEqual(txn.failureReason, 'Credit limit exceeded');

      // The card balance must be untouched by a failed charge.
      const card = await app.cards.getCard('CC1001');
      assert.strictEqual(card.currentOutstandingAmount, 0);
    }));

  it('fails transactions on a blocked card', () =>
    withApp(async (app) => {
      await openTestCard(app);
      await app.cards.blockCard('CC1001');
      const txn = await app.transactions.processTransaction({
        cardId: 'CC1001',
        merchantName: 'Walmart',
        transactionAmount: 100,
      });
      assert.strictEqual(txn.status, 'FAILED');
      assert.strictEqual(txn.failureReason, 'Card is blocked');
    }));

  it('assigns sequential transaction ids', () =>
    withApp(async (app) => {
      await openTestCard(app);
      const t1 = await app.transactions.processTransaction({
        cardId: 'CC1001',
        merchantName: 'A',
        transactionAmount: 10,
      });
      const t2 = await app.transactions.processTransaction({
        cardId: 'CC1001',
        merchantName: 'B',
        transactionAmount: 20,
      });
      assert.strictEqual(t1.transactionId, 'TXN0001');
      assert.strictEqual(t2.transactionId, 'TXN0002');
    }));

  it('throws for a non-existent card', () =>
    withApp(async (app) => {
      await assert.rejects(
        () =>
          app.transactions.processTransaction({
            cardId: 'CC9999',
            merchantName: 'X',
            transactionAmount: 10,
          }),
        NotFoundError
      );
    }));

  it('rejects a malformed amount as a usage error (not a recorded failure)', () =>
    withApp(async (app) => {
      await openTestCard(app);
      await assert.rejects(
        () =>
          app.transactions.processTransaction({
            cardId: 'CC1001',
            merchantName: 'X',
            transactionAmount: -5,
          }),
        ValidationError
      );
    }));
});
