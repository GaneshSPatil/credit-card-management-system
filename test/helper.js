// helper.js
// ---------------------------------------------------------------------------
// Small helper used by all the tests.
//
// We tell the program to use a separate "test-data" folder (so tests never
// touch the real "data" folder), and we provide a reset() function that wipes
// that folder so every test starts fresh.

const fs = require('fs');
const path = require('path');

const TEST_DATA = path.join(__dirname, 'test-data');

// This must be set before the src files read it.
process.env.DATA_DIR = TEST_DATA;

function reset() {
  fs.rmSync(TEST_DATA, { recursive: true, force: true });
}

module.exports = {
  reset: reset,
};
