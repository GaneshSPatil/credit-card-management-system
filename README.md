# Credit Card Transaction Management System

A simple credit card system built with **plain Node.js** using **classes**
(object-oriented programming). There is no database — all the data is stored in
**JSON files** on your computer.

The code uses the synchronous file system functions (no callbacks, no
`async`/`await`), so each line runs top to bottom and is easy to follow.

## How to run it

```bash
npm install      # installs mocha (used for the tests)
npm run demo     # runs a small demo that creates some data
npm test         # runs the tests
```

After running the demo, look inside the `data` folder to see the files it made.

## The classes

The code is split into two kinds of classes.

**Things (entities)** — these hold data *and* the rules about that data:

| Class | What it is |
| --- | --- |
| `Card` | One credit card. Knows how to `charge`, `pay`, and `block` itself, and works out its own `availableCredit`. |
| `Transaction` | One purchase or payment. Knows if it was a success (`isSuccess`) or a payment (`isPayment`). |
| `Bill` | One statement. Works out its own totals. |

**Managers (helpers)** — these load and save the things, using `Storage`:

| Class | What it does |
| --- | --- |
| `Storage` | Reads and writes JSON files. The only class that uses `fs`. |
| `CardManager` | Create, read, save, and block cards. |
| `TransactionManager` | Process purchases and record every transaction. |
| `BillManager` | Generate a bill and pay a bill. |
| `SearchService` | Search through transactions. |
| `CreditCardSystem` | The main class. Builds all the managers and ties them together. |

### How they fit together

`CreditCardSystem` is the one object you create. It builds everything else:

```js
const CreditCardSystem = require('./src/CreditCardSystem');

const system = new CreditCardSystem();

const card = system.cards.createCard('CC1001', 'John Doe', 50000);
system.transactions.processTransaction('CC1001', 'Amazon', 2500);
const bill = system.bills.generateBill('CC1001');
const results = system.search.search({ status: 'SUCCESS' });
```

The idea: a `Card` knows the *rules* (can it afford this charge? is it blocked?),
while a `CardManager` knows how to *save and load* cards. Keeping those two jobs
in separate classes is what makes the code tidy.

## Where the data is stored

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

- **Create a card** with a credit limit.
- **Make purchases** and check the credit limit. If a purchase is too big, or the
  card is blocked, the transaction **fails** — but it is still saved, along with
  the reason it failed.
- **Generate a bill** listing the successful purchases.
- **Pay a bill** to lower the amount owed.
- **Block a card** so it can no longer be used.
- **Search** transactions by id, merchant name, amount range, or status.

Because everything is read from and written to files, the data is still there
the next time you start the program.
