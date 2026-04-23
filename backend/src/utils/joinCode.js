/**
 * joinCode.js — Unique join code generator
 * 
 * Generates random 6-character alphanumeric codes (e.g. RM4X9K).
 * Checks for uniqueness against the Rooms table before returning.
 */

const { Room } = require('../models');

const CHARACTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluding I, O, 0, 1 for readability

/**
 * Generate a random join code
 * @param {number} length - Code length (default: 6)
 * @returns {string}
 */
const generateCode = (length = 6) => {
  let code = '';
  for (let i = 0; i < length; i++) {
    code += CHARACTERS.charAt(Math.floor(Math.random() * CHARACTERS.length));
  }
  return code;
};

/**
 * Generate a unique join code that doesn't exist in the database
 * @returns {Promise<string>} A unique 6-character join code
 */
const generateUniqueJoinCode = async () => {
  let code;
  let exists = true;
  let attempts = 0;
  const maxAttempts = 10;

  while (exists && attempts < maxAttempts) {
    code = generateCode();
    const existing = await Room.findOne({ where: { join_code: code } });
    exists = !!existing;
    attempts++;
  }

  if (exists) {
    throw new Error('Failed to generate a unique join code after multiple attempts.');
  }

  return code;
};

module.exports = { generateUniqueJoinCode, generateCode };
