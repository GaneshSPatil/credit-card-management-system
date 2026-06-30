'use strict';

const assert = require('assert');

const money = require('../src/utils/money');
const card = require('../src/domain/card');
const { ValidationError, BusinessRuleError } = require('../src/domain/errors');

/**
 * Unit tests for the pure domain layer. No file system involved — these are the
 * fastest, most focused tests and they pin down the business rules directly.
 */
describe('money', () => {
  it('rounds away floating-point drift', () => {
    assert.strictEqual(money.round(0.1 + 0.2), 0.3);
    assert.strictEqual(money.round(2500.005), 2500.01);
  });

  it('rejects non-positive amounts', () => {
    assert.throws(() => money.requirePositiveAmount(0), ValidationError);
    assert.throws(() => money.requirePositiveAmount(-5), ValidationError);
    assert.throws(() => money.requirePositiveAmount('10'), ValidationError);
    assert.throws(() => money.requirePositiveAmount(NaN), ValidationError);
  });
});

describe('card domain', () => {
  const newCard = () =>
    card.createCard({ cardId: 'CC1', cardHolderName: 'Jane', creditLimit: 1000 });

  it('creates an active card with derived available credit', () => {
    const c = newCard();
    assert.strictEqual(c.status, 'ACTIVE');
    assert.strictEqual(c.currentOutstandingAmount, 0);
    assert.strictEqual(c.availableCredit, 1000);
    assert.ok(c.createdDate);
  });

  it('requires a holder name and a positive limit', () => {
    assert.throws(() => card.createCard({ cardId: 'X', creditLimit: 100 }), ValidationError);
    assert.throws(
      () => card.createCard({ cardId: 'X', cardHolderName: 'A', creditLimit: 0 }),
      ValidationError
    );
  });

  it('charges within the limit and never mutates the input', () => {
    const c = newCard();
    const charged = card.charge(c, 400);
    assert.strictEqual(charged.currentOutstandingAmount, 400);
    assert.strictEqual(charged.availableCredit, 600);
    // immutability
    assert.strictEqual(c.currentOutstandingAmount, 0);
  });

  it('refuses a charge that exceeds available credit', () => {
    const c = newCard();
    assert.throws(() => card.charge(c, 1500), BusinessRuleError);
  });

  it('refuses to charge a blocked card', () => {
    const c = card.block(newCard());
    assert.throws(() => card.charge(c, 10), BusinessRuleError);
  });

  it('pays down the balance, capping at the amount owed', () => {
    const c = card.charge(newCard(), 300);
    const paid = card.pay(c, 1000); // more than owed
    assert.strictEqual(paid.currentOutstandingAmount, 0);
    assert.strictEqual(paid.availableCredit, 1000);
  });

  it('refuses payment when nothing is owed', () => {
    assert.throws(() => card.pay(newCard(), 100), BusinessRuleError);
  });
});
