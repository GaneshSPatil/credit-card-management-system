'use strict';

const cardModel = require('../domain/card');
const { NotFoundError, ValidationError } = require('../domain/errors');

/**
 * Application logic for managing cards: creation, lookup, and blocking.
 *
 * Services orchestrate the domain model and the repositories. They contain the
 * "what happens when" — the domain holds the "what is allowed", the repository
 * holds the "where it's stored".
 */
function createCardService({ cardRepository }) {
  /**
   * Open a new credit card.
   * @throws {ValidationError} if a card with the same id already exists.
   */
  async function openCard({ cardId, cardHolderName, creditLimit, createdDate }) {
    if (await cardRepository.exists(cardId)) {
      throw new ValidationError(`Card ${cardId} already exists`);
    }
    const card = cardModel.createCard({ cardId, cardHolderName, creditLimit, createdDate });
    return cardRepository.save(card);
  }

  /**
   * Fetch a card or throw if it is missing.
   * @throws {NotFoundError}
   */
  async function getCard(cardId) {
    const card = await cardRepository.findById(cardId);
    if (!card) throw new NotFoundError(`Card ${cardId} not found`);
    return card;
  }

  /** @returns {Promise<object[]>} all cards. */
  async function listCards() {
    return cardRepository.findAll();
  }

  /** Block a card so it can no longer be charged. Idempotent. */
  async function blockCard(cardId) {
    const card = await getCard(cardId);
    return cardRepository.save(cardModel.block(card));
  }

  /** Re-activate a previously blocked card. Idempotent. */
  async function unblockCard(cardId) {
    const card = await getCard(cardId);
    return cardRepository.save(cardModel.unblock(card));
  }

  return { openCard, getCard, listCards, blockCard, unblockCard };
}

module.exports = { createCardService };
