// CardManager.js
// ---------------------------------------------------------------------------
// The CardManager loads and saves Card objects using Storage.
// It is the bridge between Card objects (in memory) and JSON files (on disk).

const Card = require('./Card');

class CardManager {
  constructor(storage) {
    this.storage = storage;
  }

  // Create a new card and save it. Throws if the id is already taken.
  createCard(cardId, cardHolderName, creditLimit) {
    if (this.storage.readJson('cards', cardId + '.json') !== null) {
      throw new Error('Card ' + cardId + ' already exists');
    }
    const card = new Card({
      cardId: cardId,
      cardHolderName: cardHolderName,
      creditLimit: creditLimit,
    });
    this.save(card);
    return card;
  }

  // Load a card from disk and turn it back into a Card object.
  // Throws if the card does not exist.
  getCard(cardId) {
    const data = this.storage.readJson('cards', cardId + '.json');
    if (data === null) {
      throw new Error('Card ' + cardId + ' not found');
    }
    return new Card(data);
  }

  // Save a Card object to its file.
  save(card) {
    this.storage.writeJson('cards', card.cardId + '.json', card.toJSON());
  }

  // Block a card, then save it.
  blockCard(cardId) {
    const card = this.getCard(cardId);
    card.block();
    this.save(card);
    return card;
  }

  // Load every card from the cards folder.
  getAllCards() {
    const self = this;
    return this.storage.listJsonFiles('cards').map(function (fileName) {
      return new Card(self.storage.readJson('cards', fileName));
    });
  }
}

module.exports = CardManager;
