# Credit Card Transaction Management System

A simple credit card system built with **plain Node.js**. There is no database —
all the data is stored in **JSON files** on your computer.

This project is meant to be easy to read for someone new to programming. The code
uses simple functions and the synchronous file system functions (no callbacks,
no `async`/`await`).

## How to run it

```bash
npm install      # installs mocha (used for the tests)
npm run demo     # runs a small demo that creates some data
npm test         # runs the tests
```

After running the demo, look inside the `data` folder to see the files it made.

## The files

```
src/
  storage.js        Read and write JSON files (the only file that uses "fs").
  cards.js          Create, read, save, and block credit cards.
  transactions.js   Make purchases and record every transaction.
  bills.js          Generate a bill and pay a bill.
  search.js         Search through transactions.
index.js            A demo that uses all of the above.
test/               Tests written with Mocha.
```

Each file does one job, so you can read them one at a time.

## Where the data is stored

The program saves everything into the `data` folder:

```
data/
  cards/
    CC1001.json                  one file per card
  transactions/
    TXN0001.json                 one file per transaction (success or failure)
    TXN0002.json
  transaction-records.json       a short summary list of all transactions
  bills/
    BILL_CC1001_20260630.json    one file per bill
```

## What it can do

- **Create a card** with a credit limit (`cards.createCard`).
- **Make purchases** and check the credit limit (`transactions.processTransaction`).
  If a purchase is too big, or the card is blocked, the transaction **fails** —
  but it is still saved, together with the reason it failed.
- **Generate a bill** that lists the successful purchases (`bills.generateBill`).
- **Pay a bill** to lower the amount owed (`bills.payBill`).
- **Block a card** so it can no longer be used (`cards.blockCard`).
- **Search** transactions by id, merchant name, amount range, or status
  (`search.search`).

Because everything is read from and written to files, the data is always there
when you start the program again.
