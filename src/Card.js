// Card.js
// ---------------------------------------------------------------------------
// The Card class represents one credit card.
// It holds the card's data AND the rules about what you can do with it
// (charge it, pay it, block it). Keeping the data and the rules together in one
// class is the main idea behind object-oriented programming.

class Card {
  // The constructor builds a card from a plain object of values.
  // Fields that are not given get sensible defaults (a brand-new card).
  constructor(data) {
    this.cardId = data.cardId;
    this.cardHolderName = data.cardHolderName;
    this.creditLimit = data.creditLimit;
    this.currentOutstandingAmount = data.currentOutstandingAmount || 0;
    this.status = data.status || 'ACTIVE';
    this.createdDate = data.createdDate || new Date().toISOString();
  }

  // A "getter" looks like a property but is calculated each time it is read.
  // This means availableCredit can never be wrong or out of date.
  get availableCredit() {
    return this.creditLimit - this.currentOutstandingAmount;
  }

  isActive() {
    return this.status === 'ACTIVE';
  }

  isBlocked() {
    return this.status === 'BLOCKED';
  }

  // Can this card afford a purchase of this amount?
  canCharge(amount) {
    return amount <= this.availableCredit;
  }

  // Add a purchase to the card's outstanding balance.
  charge(amount) {
    this.currentOutstandingAmount = this.currentOutstandingAmount + amount;
  }

  // Pay money back. The balance never goes below zero.
  pay(amount) {
    this.currentOutstandingAmount = this.currentOutstandingAmount - amount;
    if (this.currentOutstandingAmount < 0) {
      this.currentOutstandingAmount = 0;
    }
  }

  block() {
    this.status = 'BLOCKED';
  }

  // Turn this card into a plain object ready to be saved as JSON.
  // (JSON.stringify automatically calls this method.)
  toJSON() {
    return {
      cardId: this.cardId,
      cardHolderName: this.cardHolderName,
      creditLimit: this.creditLimit,
      currentOutstandingAmount: this.currentOutstandingAmount,
      availableCredit: this.availableCredit,
      status: this.status,
      createdDate: this.createdDate,
    };
  }
}

module.exports = Card;
