'use strict';

const assert = require('assert');
const fs = require('fs').promises;
const path = require('path');

const { withApp, openTestCard } = require('./helpers');
const { ValidationError, NotFoundError } = require('../src/domain/errors');

describe('cardService', () => {
  it('opens a card and persists it to its own file', () =>
    withApp(async (app, { dataDir }) => {
      const card = await openTestCard(app);
      assert.strictEqual(card.cardId, 'CC1001');
      assert.strictEqual(card.availableCredit, 50000);

      // The card must exist on disk at cards/CC1001.json.
      const onDisk = JSON.parse(
        await fs.readFile(path.join(dataDir, 'cards', 'CC1001.json'), 'utf8')
      );
      assert.strictEqual(onDisk.cardHolderName, 'John Doe');
    }));

  it('rejects duplicate card ids', () =>
    withApp(async (app) => {
      await openTestCard(app);
      await assert.rejects(() => openTestCard(app), ValidationError);
    }));

  it('throws NotFoundError for a missing card', () =>
    withApp(async (app) => {
      await assert.rejects(() => app.cards.getCard('CC9999'), NotFoundError);
    }));

  it('blocks and unblocks a card', () =>
    withApp(async (app) => {
      await openTestCard(app);
      const blocked = await app.cards.blockCard('CC1001');
      assert.strictEqual(blocked.status, 'BLOCKED');
      const active = await app.cards.unblockCard('CC1001');
      assert.strictEqual(active.status, 'ACTIVE');
    }));

  it('lists all cards by reading the cards directory', () =>
    withApp(async (app) => {
      await openTestCard(app, { cardId: 'CC1001' });
      await openTestCard(app, { cardId: 'CC1002', cardHolderName: 'Jane Roe' });
      const cards = await app.cards.listCards();
      assert.deepStrictEqual(
        cards.map((c) => c.cardId).sort(),
        ['CC1001', 'CC1002']
      );
    }));
});
