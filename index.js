// index.js
// ---------------------------------------------------------------------------
// A small demo that uses all the features. Run it with:  npm run demo
// Afterwards, open the "data" folder to see the files that were created.

const CreditCardSystem = require('./src/CreditCardSystem');

// Create the system. It will store everything in the "data" folder.
const system = new CreditCardSystem();

// 1. Create a card.
const card = system.cards.createCard('CC1001', 'John Doe', 50000);
console.log('Created card:', card.toJSON());

// 2. Make some purchases.
system.transactions.processTransaction('CC1001', 'Amazon', 2500);
system.transactions.processTransaction('CC1001', 'Starbucks', 450);

// 3. A purchase that is too big -> it fails, but is still recorded.
const failed = system.transactions.processTransaction('CC1001', 'Ferrari', 999999);
console.log('\nFailed transaction:', failed.toJSON());

// 4. Generate a bill.
const bill = system.bills.generateBill('CC1001');
console.log('\nBill:', bill.toJSON());

// 5. Pay some money back.
const afterPayment = system.bills.payBill('CC1001', 1000);
console.log('\nCard after payment:', afterPayment.toJSON());

// 6. Block the card, then try to use it.
system.cards.blockCard('CC1001');
const blocked = system.transactions.processTransaction('CC1001', 'Walmart', 100);
console.log('\nTransaction on blocked card:', blocked.toJSON());

// 7. Search for all successful transactions.
const found = system.search.search({ status: 'SUCCESS' });
console.log('\nSuccessful transactions found:', found.length);
