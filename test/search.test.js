const assert = require('assert');
const helper = require('./helper');
const cards = require('../src/cards');
const transactions = require('../src/transactions');
const search = require('../src/search');

describe('search', function () {
  beforeEach(function () {
    helper.reset();
    cards.createCard('CC1001', 'John Doe', 100000);
    transactions.processTransaction('CC1001', 'Amazon', 2500);
    transactions.processTransaction('CC1001', 'Amazon Fresh', 800);
    transactions.processTransaction('CC1001', 'Apple', 60000);
  });

  it('finds a transaction by id', function () {
    const results = search.search({ transactionId: 'TXN0001' });
    assert.strictEqual(results.length, 1);
    assert.strictEqual(results[0].merchantName, 'Amazon');
  });

  it('finds transactions by merchant name (any matching part)', function () {
    const results = search.search({ merchantName: 'amazon' });
    assert.strictEqual(results.length, 2);
  });

  it('finds transactions by amount range', function () {
    const results = search.search({ minAmount: 1000, maxAmount: 3000 });
    assert.strictEqual(results.length, 1);
    assert.strictEqual(results[0].merchantName, 'Amazon');
  });

  it('finds transactions by status', function () {
    // Add one failed transaction to search for.
    transactions.processTransaction('CC1001', 'TooBig', 999999);
    const results = search.search({ status: 'FAILED' });
    assert.strictEqual(results.length, 1);
    assert.strictEqual(results[0].merchantName, 'TooBig');
  });
});
