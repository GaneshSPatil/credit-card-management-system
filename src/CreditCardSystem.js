// CreditCardSystem.js
// ---------------------------------------------------------------------------
// This is the main class that ties everything together.
// Create one of these and use it to do everything:
//
//   const system = new CreditCardSystem();
//   system.cards.createCard('CC1001', 'John Doe', 50000);
//   system.transactions.processTransaction('CC1001', 'Amazon', 2500);
//
// You can give it a folder to store data in. If you don't, it uses "data".

const path = require('path');

const Storage = require('./Storage');
const CardManager = require('./CardManager');
const TransactionManager = require('./TransactionManager');
const BillManager = require('./BillManager');
const SearchService = require('./SearchService');

class CreditCardSystem {
  constructor(dataDir) {
    // Default to a "data" folder next to the project.
    const folder = dataDir || path.join(__dirname, '..', 'data');

    // Build the one Storage and share it with all the managers.
    this.storage = new Storage(folder);
    this.cards = new CardManager(this.storage);
    this.transactions = new TransactionManager(this.storage, this.cards);
    this.bills = new BillManager(this.storage, this.cards, this.transactions);
    this.search = new SearchService(this.transactions);
  }
}

module.exports = CreditCardSystem;
