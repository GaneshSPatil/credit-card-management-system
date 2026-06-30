const assert = require('assert');
const helper = require('./helper');

describe('CardManager', function () {
  let system;

  beforeEach(function () {
    system = helper.freshSystem();
  });

  it('creates a card with the right starting values', function () {
    const card = system.cards.createCard('CC1001', 'John Doe', 50000);
    assert.strictEqual(card.cardHolderName, 'John Doe');
    assert.strictEqual(card.availableCredit, 50000);
    assert.strictEqual(card.status, 'ACTIVE');
  });

  it('can read a card back after saving it', function () {
    system.cards.createCard('CC1001', 'John Doe', 50000);
    const card = system.cards.getCard('CC1001');
    assert.strictEqual(card.cardId, 'CC1001');
  });

  it('does not allow two cards with the same id', function () {
    system.cards.createCard('CC1001', 'John Doe', 50000);
    assert.throws(function () {
      system.cards.createCard('CC1001', 'Someone Else', 1000);
    });
  });

  it('throws when a card is not found', function () {
    assert.throws(function () {
      system.cards.getCard('CC9999');
    });
  });

  it('can block a card', function () {
    system.cards.createCard('CC1001', 'John Doe', 50000);
    const card = system.cards.blockCard('CC1001');
    assert.strictEqual(card.status, 'BLOCKED');
  });
});
