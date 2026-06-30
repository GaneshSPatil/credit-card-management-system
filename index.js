// index.js
// ---------------------------------------------------------------------------
// A small demo that uses all the features. Run it with:  npm run demo
// Afterwards, open the "data" folder to see the files that were created.

const cards = require('./src/cards');
const transactions = require('./src/transactions');
const bills = require('./src/bills');
const search = require('./src/search');

// 1. Create a card.
const card = cards.createCard('CC1001', 'John Doe', 50000);
console.log('Created card:', card);

// 2. Make some purchases.
transactions.processTransaction('CC1001', 'Amazon', 2500);
transactions.processTransaction('CC1001', 'Starbucks', 450);

// 3. A purchase that is too big -> it fails, but is still recorded.
const failed = transactions.processTransaction('CC1001', 'Ferrari', 999999);
console.log('\nFailed transaction:', failed);

// 4. Generate a bill.
const bill = bills.generateBill('CC1001');
console.log('\nBill:', bill);

// 5. Pay some money back.
const afterPayment = bills.payBill('CC1001', 1000);
console.log('\nCard after payment:', afterPayment);

// 6. Block the card, then try to use it.
cards.blockCard('CC1001');
const blocked = transactions.processTransaction('CC1001', 'Walmart', 100);
console.log('\nTransaction on blocked card:', blocked);

// 7. Search for all successful transactions.
const found = search.search({ status: 'SUCCESS' });
console.log('\nSuccessful transactions found:', found.length);
