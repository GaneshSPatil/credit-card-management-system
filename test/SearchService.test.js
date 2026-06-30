const assert = require('assert');
const helper = require('./helper');

describe('SearchService', function () {
  let system;

  beforeEach(function () {
    system = helper.freshSystem();
    system.cards.createCard('CC1001', 'John Doe', 100000);
    system.transactions.processTransaction('CC1001', 'Amazon', 2500);
    system.transactions.processTransaction('CC1001', 'Amazon Fresh', 800);
    system.transactions.processTransaction('CC1001', 'Apple', 60000);
  });

  it('finds a transaction by id', function () {
    const results = system.search.search({ transactionId: 'TXN0001' });
    assert.strictEqual(results.length, 1);
    assert.strictEqual(results[0].merchantName, 'Amazon');
  });

  it('finds transactions by merchant name (any matching part)', function () {
    const results = system.search.search({ merchantName: 'amazon' });
    assert.strictEqual(results.length, 2);
  });

  it('finds transactions by amount range', function () {
    const results = system.search.search({ minAmount: 1000, maxAmount: 3000 });
    assert.strictEqual(results.length, 1);
    assert.strictEqual(results[0].merchantName, 'Amazon');
  });

  it('finds transactions by status', function () {
    system.transactions.processTransaction('CC1001', 'TooBig', 999999);
    const results = system.search.search({ status: 'FAILED' });
    assert.strictEqual(results.length, 1);
    assert.strictEqual(results[0].merchantName, 'TooBig');
  });
});
