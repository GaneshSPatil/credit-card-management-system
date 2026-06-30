// helper.js
// ---------------------------------------------------------------------------
// Helper used by the tests. It gives back a fresh CreditCardSystem that stores
// its data in a separate "test-data" folder, wiped clean each time so every
// test starts from nothing.

const fs = require('fs');
const path = require('path');

const CreditCardSystem = require('../src/CreditCardSystem');

const TEST_DATA = path.join(__dirname, 'test-data');

function freshSystem() {
  fs.rmSync(TEST_DATA, { recursive: true, force: true });
  return new CreditCardSystem(TEST_DATA);
}

module.exports = {
  freshSystem: freshSystem,
};
