// cards.js
// ---------------------------------------------------------------------------
// Everything about credit cards: creating them, reading them, saving them,
// and blocking them. Each card is stored in its own file, e.g.
//   data/cards/CC1001.json

const storage = require('./storage');

// Create a new credit card and save it to a file.
function createCard(cardId, cardHolderName, creditLimit) {
  // Don't allow two cards with the same id.
  if (storage.readJson('cards', cardId + '.json') !== null) {
    throw new Error('Card ' + cardId + ' already exists');
  }

  const card = {
    cardId: cardId,
    cardHolderName: cardHolderName,
    creditLimit: creditLimit,
    currentOutstandingAmount: 0,
    availableCredit: creditLimit,
    status: 'ACTIVE',
    createdDate: new Date().toISOString(),
  };

  saveCard(card);
  return card;
}

// Read one card from its file. Throws if the card does not exist.
function getCard(cardId) {
  const card = storage.readJson('cards', cardId + '.json');
  if (card === null) {
    throw new Error('Card ' + cardId + ' not found');
  }
  return card;
}

// Save a card back to its file.
// We always recalculate availableCredit here so it can never be wrong.
function saveCard(card) {
  card.availableCredit = card.creditLimit - card.currentOutstandingAmount;
  storage.writeJson('cards', card.cardId + '.json', card);
}

// Block a card so it can no longer be used for transactions.
function blockCard(cardId) {
  const card = getCard(cardId);
  card.status = 'BLOCKED';
  saveCard(card);
  return card;
}

// Read every card from the cards folder.
function getAllCards() {
  const files = storage.listJsonFiles('cards');
  return files.map(function (fileName) {
    return storage.readJson('cards', fileName);
  });
}

module.exports = {
  createCard: createCard,
  getCard: getCard,
  saveCard: saveCard,
  blockCard: blockCard,
  getAllCards: getAllCards,
};
