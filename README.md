# Credit Card Transaction Management System

A simple banking simulation built in **pure Node.js**, using the **file system as
the only database**. Every card, transaction, and bill is a JSON file on disk.

This project is intentionally written as a **reference for clean, layered code**:
small modules with a single responsibility, pure business logic separated from
I/O, dependency injection at the edges, and a focused unit-test suite.

## Quick start

```bash
npm install      # install mocha (the only dependency)
npm test         # run the unit tests
npm run demo     # run an end-to-end demo against ./data and ./data/bills
```

## Architecture

The code is organized in layers, each depending only on the layer below it. This
is the heart of the "good code" story — concerns don't leak across boundaries.

```
index.js / tests          ← entry points
        │
   src/app.js              ← composition root (wires everything via DI)
        │
   services/               ← orchestration ("what happens when")
   cardService, transactionService, billService,
   searchService, recoveryService
        │
   repositories/           ← persistence per entity ("where it's stored")
   cardRepository, transactionRepository, billRepository
        │
   domain/                 ← pure business rules ("what is allowed")
   card, transaction, errors          (no I/O, fully unit-testable)
        │
   infrastructure/         ← the ONLY module that touches `fs`
   fileStore
```

Why this shape:

- **The domain layer is pure.** `card.js` and `transaction.js` are plain
  functions that take an object and return a new object — no file system, no
  dates pulled from global state unless injected. The business rules (credit
  limit, blocked cards, payment capping) are therefore trivial to test in
  isolation, with no mocks.
- **All I/O is funnelled through `fileStore.js`.** Swapping the file system for a
  real database would mean rewriting one module, not the whole app.
- **Dependency injection via factory functions.** Nothing reaches out for its own
  dependencies; `createApp({ dataDir })` builds the graph. That's exactly what
  lets each test run against an isolated temp directory.
- **Errors are typed.** `ValidationError`, `NotFoundError`, and
  `BusinessRuleError` let callers distinguish a bad request from a missing entity
  from a declined-but-valid operation.

## On-disk layout

The file system *is* the database. After running the demo:

```
data/
├── cards/
│   └── CC1001.json                  # one file per card
├── transactions/
│   ├── TXN0001.json                 # one file per transaction (success OR failure)
│   └── TXN0002.json
├── transaction-records.json         # master index of transaction summaries
└── bills/
    └── BILL_CC1001_20260630.json    # one file per generated bill
```

## Features (mapped to the spec)

| Requirement | Where it lives |
| --- | --- |
| 1. Credit card management | `domain/card.js`, `services/cardService.js` |
| 2. Transaction processing | `services/transactionService.js` |
| 3. Per-transaction files | `repositories/transactionRepository.js` |
| 4. Master transaction record | `transaction-records.json` via the same repo |
| 5. Credit-limit validation | `domain/card.js` (`canCharge`, `charge`) |
| 6. Bill generation | `services/billService.js`, `repositories/billRepository.js` |
| 7. Bill payment | `services/billService.js` (`payBill`) |
| 8. Card blocking | `cardService.blockCard` + decline in `transactionService` |
| 9. Transaction search | `services/searchService.js` |
| 10. System recovery | `services/recoveryService.js` |

### Key design decisions

- **Failed transactions are recorded, not thrown.** A declined charge (over
  limit, blocked card) is a *business outcome*, so it's saved as a `FAILED`
  transaction with a `failureReason`. Only genuine usage errors (missing card,
  malformed amount) throw.
- **Sequential ids are derived from disk** (`TXN0001`, `TXN0002`, …) rather than
  an in-memory counter, so they stay correct across restarts — satisfying the
  recovery requirement.
- **`availableCredit` is always recomputed** from `creditLimit -
  currentOutstandingAmount`, so it can never drift out of sync.
- **Money is rounded at the boundaries** to avoid floating-point drift
  (`utils/money.js`).
- **Payments are recorded as `PAYMENT`-type transactions** capped at the amount
  owed, and the recovery service can independently recompute every card's
  balance from its history to detect on-disk corruption.

## Tests

`npm test` runs Mocha against `test/**/*.test.js` (32 tests). The suite covers:

- pure domain rules (`domain.test.js`),
- each service against a real, isolated temp directory,
- persistence of files and the master index,
- search across every dimension,
- restart/recovery and an integrity check that catches corrupted card files.
