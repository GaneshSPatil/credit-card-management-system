'use strict';

/**
 * Runnable demonstration of the Credit Card Transaction Management System.
 *
 * Run with `npm run demo`. It exercises every feature end-to-end against the
 * real file system (`./data` and `./bills`), printing what happens at each step.
 * Because the file system is the database, you can inspect those folders
 * afterwards to see the persisted state.
 */
const { createApp } = require('./src/app');

function log(title, value) {
  console.log(`\n=== ${title} ===`);
  if (value !== undefined) console.log(JSON.stringify(value, null, 2));
}

async function main() {
  const app = createApp();

  // 1. Open two cards.
  const alice = await app.cards.openCard({
    cardId: `CC${Date.now()}`,
    cardHolderName: 'Alice Smith',
    creditLimit: 50000,
  });
  log('Opened card', alice);

  // 2. A couple of successful purchases.
  await app.transactions.processTransaction({
    cardId: alice.cardId,
    merchantName: 'Amazon',
    transactionAmount: 2500,
  });
  await app.transactions.processTransaction({
    cardId: alice.cardId,
    merchantName: 'Starbucks',
    transactionAmount: 450,
  });

  // 3. A purchase that exceeds the limit -> recorded as FAILED.
  const declined = await app.transactions.processTransaction({
    cardId: alice.cardId,
    merchantName: 'Ferrari',
    transactionAmount: 999999,
  });
  log('Declined transaction (still recorded)', declined);

  // 4. Generate a bill.
  const { bill, filePath } = await app.bills.generateBill(alice.cardId);
  log(`Bill written to ${filePath}`, bill);

  // 5. Pay part of the balance.
  const payment = await app.bills.payBill(alice.cardId, 1000);
  log('After payment', payment.card);

  // 6. Block the card, then watch a transaction fail.
  await app.cards.blockCard(alice.cardId);
  const blocked = await app.transactions.processTransaction({
    cardId: alice.cardId,
    merchantName: 'Walmart',
    transactionAmount: 100,
  });
  log('Transaction on blocked card', blocked);

  // 7. Search.
  const successes = await app.search({ cardId: alice.cardId, status: 'SUCCESS' });
  log(`Search: ${successes.length} successful transactions`, successes.map((t) => t.merchantName));

  // 8. Recovery / integrity check.
  const integrity = await app.recovery.checkIntegrity();
  log('Integrity check', integrity);
}

main().catch((err) => {
  console.error('Demo failed:', err);
  process.exitCode = 1;
});
