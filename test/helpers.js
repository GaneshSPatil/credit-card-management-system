'use strict';

const fs = require('fs').promises;
const os = require('os');
const path = require('path');

const { createApp } = require('../src/app');

/**
 * Test helpers.
 *
 * Every integration test runs against a fresh, isolated temp directory so tests
 * never see each other's files and never touch the real `./data` folder.
 * `withApp` handles setup and guaranteed cleanup.
 */

/** Create an app rooted at a brand-new temp directory. */
async function makeApp() {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ccms-test-'));
  const app = createApp({ dataDir });
  return { app, dataDir };
}

/** Recursively remove a directory, ignoring errors. */
async function cleanup(dataDir) {
  await fs.rm(dataDir, { recursive: true, force: true });
}

/**
 * Run a test body with a freshly-created app, cleaning up afterwards even if
 * the body throws.
 * @param {(app: object, ctx: { dataDir: string }) => Promise<void>} body
 */
async function withApp(body) {
  const { app, dataDir } = await makeApp();
  try {
    await body(app, { dataDir });
  } finally {
    await cleanup(dataDir);
  }
}

/** Convenience: open a standard active card for a test. */
async function openTestCard(app, overrides = {}) {
  return app.cards.openCard({
    cardId: 'CC1001',
    cardHolderName: 'John Doe',
    creditLimit: 50000,
    ...overrides,
  });
}

module.exports = { makeApp, cleanup, withApp, openTestCard };
