const assert = require('assert');
const helper = require('./helper');
const cards = require('../src/cards');
const transactions = require('../src/transactions');

describe('transactions', function () {
  beforeEach(function () {
    helper.reset();
    cards.createCard('CC1001', 'John Doe', 50000);
  });

  it('processes a successful transaction and updates the card', function () {
    const txn = transactions.processTransaction('CC1001', 'Amazon', 2500);
    assert.strictEqual(txn.status, 'SUCCESS');
    assert.strictEqual(txn.transactionId, 'TXN0001');

    const card = cards.getCard('CC1001');
    assert.strictEqual(card.currentOutstandingAmount, 2500);
    assert.strictEqual(card.availableCredit, 47500);
  });

  it('fails a transaction that is over the credit limit', function () {
    const txn = transactions.processTransaction('CC1001', 'Ferrari', 999999);
    assert.strictEqual(txn.status, 'FAILED');
    assert.strictEqual(txn.failureReason, 'Credit limit exceeded');

    // A failed transaction must not change the card balance.
    const card = cards.getCard('CC1001');
    assert.strictEqual(card.currentOutstandingAmount, 0);
  });

  it('fails a transaction on a blocked card', function () {
    cards.blockCard('CC1001');
    const txn = transactions.processTransaction('CC1001', 'Walmart', 100);
    assert.strictEqual(txn.status, 'FAILED');
    assert.strictEqual(txn.failureReason, 'Card is blocked');
  });

  it('gives each transaction a new id', function () {
    const first = transactions.processTransaction('CC1001', 'Amazon', 100);
    const second = transactions.processTransaction('CC1001', 'Apple', 200);
    assert.strictEqual(first.transactionId, 'TXN0001');
    assert.strictEqual(second.transactionId, 'TXN0002');
  });
});
