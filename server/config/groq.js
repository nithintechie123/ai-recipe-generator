const Groq = require("groq-sdk");

/**
 * Shared Groq SDK client configured from GROQ_API_KEY in server/.env.
 */
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

module.exports = { groq };
