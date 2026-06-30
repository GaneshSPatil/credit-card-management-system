'use strict';

const path = require('path');

/**
 * Central configuration. The default data directory is `./data` relative to the
 * project root, overridable via the `DATA_DIR` environment variable. Tests
 * inject their own throwaway directory instead of using this default.
 */
const DEFAULT_DATA_DIR =
  process.env.DATA_DIR || path.resolve(__dirname, '..', 'data');

module.exports = { DEFAULT_DATA_DIR };
