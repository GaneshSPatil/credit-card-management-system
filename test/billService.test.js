'use strict';

const assert = require('assert');
const fs = require('fs').promises;

const { withApp, openTestCard } = require('./helpers');

async function purchase(app, merchantName, amount) {
  return app.transactions.processTransaction({
    cardId: 'CC1001',
    merchantName,
    transactionAmount: amount,
  });
}

describe('billService', () => {
  it('generates a bill listing only successful purchases', () =>
    withApp(async (app) => {
      await openTestCard(app, { creditLimit: 10000 });
      await purchase(app, 'Amazon', 2500);
      await purchase(app, 'Starbucks', 500);
      await purchase(app, 'Ferrari', 999999); // fails, excluded

      const { bill, filePath } = await app.bills.generateBill('CC1001');

      assert.strictEqual(bill.transactionCount, 2);
      assert.strictEqual(bill.totalCharged, 3000);
      assert.strictEqual(bill.totalOutstandingAmount, 3000);
      assert.ok(/BILL_CC1001_\d{8}\.json$/.test(filePath));

      // The bill file must actually be on disk.
      const onDisk = JSON.parse(await fs.readFile(filePath, 'utf8'));
      assert.strictEqual(onDisk.transactionCount, 2);
    }));

  it('applies a payment, reducing outstanding and increasing available credit', () =>
    withApp(async (app) => {
      await openTestCard(app, { creditLimit: 10000 });
      await purchase(app, 'Amazon', 4000);

      const { card, transaction } = await app.bills.payBill('CC1001', 1500);
      assert.strictEqual(card.currentOutstandingAmount, 2500);
      assert.strictEqual(card.availableCredit, 7500);
      assert.strictEqual(transaction.type, 'PAYMENT');
      assert.strictEqual(transaction.transactionAmount, 1500);
    }));

  it('caps a payment at the outstanding balance and records the applied amount', () =>
    withApp(async (app) => {
      await openTestCard(app, { creditLimit: 10000 });
      await purchase(app, 'Amazon', 1000);

      const { card, transaction } = await app.bills.payBill('CC1001', 5000);
      assert.strictEqual(card.currentOutstandingAmount, 0);
      assert.strictEqual(transaction.transactionAmount, 1000); // not 5000
    }));
});
