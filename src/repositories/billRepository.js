'use strict';

const BILLS_DIR = 'bills';

/**
 * Persistence for generated bills: `bills/BILL_<cardId>_<YYYYMMDD>.json`.
 */
function createBillRepository(store) {
  /** Format a Date as YYYYMMDD for use in the bill file name. */
  function dateStamp(date) {
    const yyyy = date.getUTCFullYear();
    const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(date.getUTCDate()).padStart(2, '0');
    return `${yyyy}${mm}${dd}`;
  }

  /** Persist a bill and return its absolute file path. */
  async function save(bill) {
    const stamp = dateStamp(new Date(bill.billDate));
    const fileName = `BILL_${bill.cardId}_${stamp}.json`;
    return store.writeJson([BILLS_DIR, fileName], bill);
  }

  return { save };
}

module.exports = { createBillRepository, BILLS_DIR };
