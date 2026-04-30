/**
 * @typedef {Object} RpsRecord
 * @property {string} id
 * @property {string} date
 * @property {string[]} players
 * @property {string=} winner
 * @property {string=} loser
 * @property {string=} payer
 * @property {string=} item
 * @property {number} amount
 * @property {string=} memo
 * @property {string} createdAt
 */

/**
 * @typedef {Object} ParsedRecordDraft
 * @property {string=} date
 * @property {string[]=} players
 * @property {string=} winner
 * @property {string=} loser
 * @property {string=} payer
 * @property {string=} item
 * @property {number=} amount
 * @property {string=} memo
 * @property {string[]} missingFields
 * @property {string=} followupQuestion
 */

export {};
