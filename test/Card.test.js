// Tests for the Card class on its own (no files involved).
// These show the card's rules in the clearest possible way.

const assert = require('assert');
const Card = require('../src/Card');

describe('Card', function () {
  function newCard() {
    return new Card({ cardId: 'CC1', cardHolderName: 'Jane', creditLimit: 1000 });
  }

  it('starts active with the full credit available', function () {
    const card = newCard();
    assert.strictEqual(card.status, 'ACTIVE');
    assert.strictEqual(card.currentOutstandingAmount, 0);
    assert.strictEqual(card.availableCredit, 1000);
  });

  it('recalculates availableCredit after a charge', function () {
    const card = newCard();
    card.charge(400);
    assert.strictEqual(card.currentOutstandingAmount, 400);
    assert.strictEqual(card.availableCredit, 600);
  });

  it('knows whether it can afford a charge', function () {
    const card = newCard();
    assert.strictEqual(card.canCharge(1000), true);
    assert.strictEqual(card.canCharge(1001), false);
  });

  it('can be blocked', function () {
    const card = newCard();
    card.block();
    assert.strictEqual(card.isBlocked(), true);
    assert.strictEqual(card.isActive(), false);
  });

  it('never lets the balance go below zero when paying', function () {
    const card = newCard();
    card.charge(300);
    card.pay(1000);
    assert.strictEqual(card.currentOutstandingAmount, 0);
  });
});
