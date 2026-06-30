const assert = require('assert');
const helper = require('./helper');
const cards = require('../src/cards');

describe('cards', function () {
  // Start every test with an empty data folder.
  beforeEach(function () {
    helper.reset();
  });

  it('creates a card with the right starting values', function () {
    const card = cards.createCard('CC1001', 'John Doe', 50000);
    assert.strictEqual(card.cardHolderName, 'John Doe');
    assert.strictEqual(card.creditLimit, 50000);
    assert.strictEqual(card.currentOutstandingAmount, 0);
    assert.strictEqual(card.availableCredit, 50000);
    assert.strictEqual(card.status, 'ACTIVE');
  });

  it('can read a card back after saving it', function () {
    cards.createCard('CC1001', 'John Doe', 50000);
    const card = cards.getCard('CC1001');
    assert.strictEqual(card.cardId, 'CC1001');
  });

  it('does not allow two cards with the same id', function () {
    cards.createCard('CC1001', 'John Doe', 50000);
    assert.throws(function () {
      cards.createCard('CC1001', 'Someone Else', 1000);
    });
  });

  it('throws when a card is not found', function () {
    assert.throws(function () {
      cards.getCard('CC9999');
    });
  });

  it('can block a card', function () {
    cards.createCard('CC1001', 'John Doe', 50000);
    const card = cards.blockCard('CC1001');
    assert.strictEqual(card.status, 'BLOCKED');
  });
});
