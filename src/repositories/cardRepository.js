'use strict';

const { withDerivedFields } = require('../domain/card');

const CARDS_DIR = 'cards';

/**
 * Persistence for cards. Each card lives in its own file: `cards/<cardId>.json`.
 *
 * The repository hides the file layout from the services above — they just ask
 * for "the card with this id" and get a plain object back.
 */
function createCardRepository(store) {
  const fileFor = (cardId) => [CARDS_DIR, `${cardId}.json`];

  /** @returns {Promise<object|null>} the card, or null if it doesn't exist. */
  async function findById(cardId) {
    const card = await store.readJson(...fileFor(cardId));
    return card ? withDerivedFields(card) : null;
  }

  /** @returns {Promise<boolean>} */
  async function exists(cardId) {
    return store.exists(...fileFor(cardId));
  }

  /** Persist a card (create or overwrite), normalizing derived fields first. */
  async function save(card) {
    const normalized = withDerivedFields(card);
    await store.writeJson(fileFor(normalized.cardId), normalized);
    return normalized;
  }

  /** @returns {Promise<object[]>} every card on disk. */
  async function findAll() {
    const ids = await store.list(CARDS_DIR, { extension: '.json', stripExtension: true });
    const cards = await Promise.all(ids.map((id) => findById(id)));
    return cards.filter(Boolean);
  }

  return { findById, exists, save, findAll };
}

module.exports = { createCardRepository, CARDS_DIR };
