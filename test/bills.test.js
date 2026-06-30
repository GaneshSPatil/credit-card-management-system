const assert = require('assert');
const helper = require('./helper');
const cards = require('../src/cards');
const transactions = require('../src/transactions');
const bills = require('../src/bills');

describe('bills', function () {
  beforeEach(function () {
    helper.reset();
    cards.createCard('CC1001', 'John Doe', 50000);
  });

  it('generates a bill with only the successful purchases', function () {
    transactions.processTransaction('CC1001', 'Amazon', 2500);
    transactions.processTransaction('CC1001', 'Starbucks', 500);
    transactions.processTransaction('CC1001', 'Ferrari', 999999); // fails

    const bill = bills.generateBill('CC1001');
    assert.strictEqual(bill.transactionCount, 2);
    assert.strictEqual(bill.totalOutstandingAmount, 3000);
  });

  it('lowers the outstanding amount when a bill is paid', function () {
    transactions.processTransaction('CC1001', 'Amazon', 4000);

    const card = bills.payBill('CC1001', 1500);
    assert.strictEqual(card.currentOutstandingAmount, 2500);
    assert.strictEqual(card.availableCredit, 47500);
  });

  it('does not let the outstanding amount go below zero', function () {
    transactions.processTransaction('CC1001', 'Amazon', 1000);

    const card = bills.payBill('CC1001', 5000);
    assert.strictEqual(card.currentOutstandingAmount, 0);
  });
});
